import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { AuditLog, GuestCustomer, Order, Payment, Product, User } from '../../database/schemas';
import { AuthenticatedRequest, RequestActor } from '../../common/auth';
import { PaginationQuery, toMeta } from '../../common/pagination';
import { PaymentsService } from '../payments/payments.service';
import { CheckoutDto, AdminOrderQuery, UpdateOrderStatusDto } from './orders.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { canTransitionFulfillment, effectiveUnitPrice } from './order-rules';
import { cookiePolicy } from '../../common/cookies';

type OrderWithId = Order & { _id: Types.ObjectId; createdAt?: Date; updatedAt?: Date; guestAccessHash?: string; requestHash?: string; idempotencyKey?: string };
type PaymentWithId = Payment & { _id: Types.ObjectId };
type CustomerRow = { _id: Types.ObjectId; name: string; email: string; phone?: string; createdAt?: Date; lastOrderAt?: Date; role?: string };
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const UNPAID_ORDER_WINDOW_MS = 15 * 60 * 1000;
const equalHash = (left: string, right: string) => {
  const a = Buffer.from(left); const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};

function orderDto(order: OrderWithId, payment?: PaymentWithId | null, includeAdminNotes = false) {
  const isGuest = !order.userId;
  const { _id, __v: _version, userId: _user, guestCustomerId: _guestCustomer, guestAccessHash: _guestHash, idempotencyKey: _idem, requestHash: _requestHash, ...fields } = order as unknown as OrderWithId & { __v?: number; guestCustomerId?: Types.ObjectId };
  const statusHistory = (fields.statusHistory ?? []).map(({ actorId: _actorId, reason, ...event }) => ({
    ...event,
    ...(includeAdminNotes ? { reason } : {}),
  }));
  const paymentValue = payment ? {
    id: payment._id.toString(), status: payment.status, method: payment.method,
    expectedAmount: payment.expectedAmount, amountPaid: payment.amountPaid,
    transferMemo: payment.transferMemo, bank: payment.bankInstructionSnapshot,
    paymentLinkId: payment.paymentLinkId, checkoutUrl: payment.checkoutUrl,
    ...(payment.payosQrCode || payment.payosBankBin || payment.payosAccountNumber || payment.payosAccountName ? {
      payos: {
        qrCode: payment.payosQrCode,
        bankBin: payment.payosBankBin,
        accountNumber: payment.payosAccountNumber,
        accountName: payment.payosAccountName,
      },
    } : {}),
    payosReturnUrl: payment.payosReturnUrl,
    buyerReportedAt: payment.buyerReportedAt, verifiedAt: payment.verifiedAt, expiredAt: payment.expiredAt,
    ...(includeAdminNotes ? {
      transactionReference: payment.transactionReference,
      verificationNote: payment.verificationNote,
      history: payment.history.map(({ actorId: _actorId, ...event }) => event),
    } : {}),
  } : undefined;
  return { id: _id.toString(), ...fields, isGuest, statusHistory, ...(paymentValue ? { payment: paymentValue } : {}) };
}

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);
  private expirationSweepRunning = false;

  constructor(
    @InjectModel(Order.name) private readonly orders: Model<Order>,
    @InjectModel(GuestCustomer.name) private readonly guestCustomers: Model<GuestCustomer>,
    @InjectModel(Payment.name) private readonly payments: Model<Payment>,
    @InjectModel(Product.name) private readonly products: Model<Product>,
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(AuditLog.name) private readonly audits: Model<AuditLog>,
    @InjectConnection() private readonly connection: Connection,
    private readonly paymentService: PaymentsService,
    private readonly notificationService: NotificationsService,
    private readonly config: ConfigService,
  ) {}

  async checkout(input: CheckoutDto, idempotencyKey: string | undefined, guestKey: string | undefined, actor: RequestActor | undefined, request: AuthenticatedRequest, response: import('express').Response) {
    if (!idempotencyKey || !/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)) throw new BadRequestException('IDEMPOTENCY_KEY_REQUIRED');
    if (input.items.length !== new Set(input.items.map((line) => line.productId)).size) throw new BadRequestException('DUPLICATE_PRODUCT_LINE');
    if (!actor && guestKey && (guestKey.length < 32 || guestKey.length > 128)) throw new BadRequestException('GUEST_ORDER_KEY_INVALID');
    const recoveryCookieName = this.checkoutRecoveryCookieName(idempotencyKey);
    const recoveryKey = request.cookies?.[recoveryCookieName];
    const checkoutGuestKey = actor ? undefined : (recoveryKey && recoveryKey.length >= 32 && recoveryKey.length <= 128 ? recoveryKey : undefined) ?? guestKey ?? randomBytes(32).toString('hex');
    if (checkoutGuestKey) this.grantCheckoutRecoveryAccess(idempotencyKey, checkoutGuestKey, response);
    const requestHash = hash(JSON.stringify({
      items: input.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      customer: { name: input.customer.name.trim(), email: input.customer.email.trim().toLowerCase(), phone: input.customer.phone.trim() },
      shippingAddress: input.shippingAddress,
    }));

    const existing = await this.orders.findOne({ idempotencyKey }).select('+requestHash +guestAccessHash').lean() as unknown as OrderWithId | null;
    if (existing) {
      if (existing.requestHash !== requestHash || (actor && existing.userId?.toString() !== actor.id) || (!actor && (!checkoutGuestKey || !existing.guestAccessHash || !equalHash(hash(checkoutGuestKey), existing.guestAccessHash)))) {
        throw new ConflictException('IDEMPOTENCY_CONFLICT');
      }
      const payment = await this.payments.findOne({ orderId: existing._id }).lean() as unknown as PaymentWithId | null;
      if (!payment) throw new ServiceUnavailableException('ORDER_PAYMENT_UNAVAILABLE');
      if (!actor) this.grantGuestAccess(existing._id.toString(), checkoutGuestKey!, response);
      this.clearCheckoutRecoveryAccess(idempotencyKey, response);
      const linkedPayment = await this.ensurePayosLinkOrKeepPayment(existing, payment);
      return { data: orderDto(existing, linkedPayment) };
    }

    const orderId = new Types.ObjectId();
    const orderNumber = `MK-${new Date().getUTCFullYear()}-${Date.now().toString().slice(-7)}${randomBytes(2).readUInt16BE(0).toString().padStart(5, '0')}`;
    const { orderCode: payosOrderCode, transferMemo } = await this.paymentService.allocatePayosOrderCode();
    const guestAccessHash = actor ? undefined : hash(checkoutGuestKey!);
    const session = await this.connection.startSession();
    try {
      await session.withTransaction(async () => {
        const requestedIds = input.items.map((line) => new Types.ObjectId(line.productId));
        const products = await this.products.find({ _id: { $in: requestedIds }, status: 'active' }).session(session);
        if (products.length !== requestedIds.length) throw new ConflictException('PRODUCT_UNAVAILABLE');
        const snapshots = [];
        for (const line of input.items) {
          const product = products.find((candidate) => candidate._id.toString() === line.productId);
          if (!product) throw new ConflictException('PRODUCT_UNAVAILABLE');
          const unitPrice = effectiveUnitPrice(product.price, product.discountPrice);
          snapshots.push({
            productId: product._id,
            sku: product.sku,
            name: product.name,
            category: product.category,
            listUnitPrice: product.price,
            unitPrice,
            discountAmount: product.price - unitPrice,
            quantity: line.quantity,
            lineTotal: unitPrice * line.quantity,
          });
        }
        const subtotal = snapshots.reduce((total, line) => total + line.lineTotal, 0);
        if (!Number.isSafeInteger(subtotal) || subtotal <= 0) throw new BadRequestException('INVALID_ORDER_TOTAL');
        for (const line of input.items) {
          const changed = await this.products.updateOne(
            { _id: line.productId, status: 'active', stock: { $gte: line.quantity } },
            { $inc: { stock: -line.quantity } },
            { session },
          );
          if (changed.modifiedCount !== 1) throw new ConflictException('INSUFFICIENT_STOCK');
        }
        const guestCustomer = actor ? undefined : await this.guestCustomers.findOneAndUpdate(
          { email: input.customer.email.trim().toLowerCase() },
          { $set: { name: input.customer.name.trim(), phone: input.customer.phone.trim(), lastOrderAt: new Date() }, $setOnInsert: { email: input.customer.email.trim().toLowerCase() } },
          { returnDocument: 'after', upsert: true, session, setDefaultsOnInsert: true },
        );
        const [order] = await this.orders.create([{
          _id: orderId,
          orderNumber,
          ...(actor ? { userId: new Types.ObjectId(actor.id) } : { guestCustomerId: guestCustomer?._id, guestAccessHash }),
          idempotencyKey,
          requestHash,
          customer: { name: input.customer.name.trim(), email: input.customer.email.trim().toLowerCase(), phone: input.customer.phone.trim() },
          shippingAddress: input.shippingAddress,
          items: snapshots,
          subtotal,
          currency: 'VND',
          fulfillmentStatus: 'pending',
          expiresAt: new Date(Date.now() + UNPAID_ORDER_WINDOW_MS),
          statusHistory: [],
        }], { session });
        await this.paymentService.createPayment(order._id, subtotal, transferMemo, payosOrderCode, session);
        await this.notificationService.enqueueOrderEmail(order._id, session);
      });
    } catch (error) {
      if (this.isDuplicateKey(error)) {
        const duplicate = await this.orders.findOne({ idempotencyKey }).select('+requestHash +guestAccessHash').lean() as unknown as OrderWithId | null;
        if (duplicate?.requestHash === requestHash && (actor ? duplicate.userId?.toString() === actor.id : Boolean(checkoutGuestKey && duplicate.guestAccessHash && equalHash(hash(checkoutGuestKey), duplicate.guestAccessHash)))) {
          const payment = await this.payments.findOne({ orderId: duplicate._id }).lean() as unknown as PaymentWithId | null;
          if (payment) {
            if (!actor) this.grantGuestAccess(duplicate._id.toString(), checkoutGuestKey!, response);
            this.clearCheckoutRecoveryAccess(idempotencyKey, response);
            const linkedPayment = await this.ensurePayosLinkOrKeepPayment(duplicate, payment);
            return { data: orderDto(duplicate, linkedPayment) };
          }
        }
        throw new ConflictException('IDEMPOTENCY_CONFLICT');
      }
      throw error;
    } finally {
      await session.endSession();
    }
    const savedOrder = await this.orders.findById(orderId).lean() as unknown as OrderWithId | null;
    const payment = await this.payments.findOne({ orderId }).lean() as unknown as PaymentWithId | null;
    if (!savedOrder || !payment) throw new ServiceUnavailableException('ORDER_CREATE_INCOMPLETE');
    if (!actor) this.grantGuestAccess(orderId.toString(), checkoutGuestKey!, response);
    this.clearCheckoutRecoveryAccess(idempotencyKey, response);
    const linkedPayment = await this.ensurePayosLinkOrKeepPayment(savedOrder, payment);
    return { data: orderDto(savedOrder, linkedPayment) };
  }

  async recoverCheckout(idempotencyKey: string | undefined, guestKey: string | undefined, actor: RequestActor | undefined, request: AuthenticatedRequest, response: import('express').Response) {
    if (!idempotencyKey || !/^[A-Za-z0-9_-]{16,128}$/.test(idempotencyKey)) throw new BadRequestException('IDEMPOTENCY_KEY_REQUIRED');
    let order = await this.orders.findOne({ idempotencyKey }).select('+guestAccessHash').lean() as unknown as OrderWithId | null;
    if (!order) throw new NotFoundException('NOT_FOUND');
    const isOwner = actor?.role === 'admin' || (actor && order.userId?.toString() === actor.id);
    if (!isOwner) {
      const checkoutGuestKey = guestKey ?? request.cookies?.[this.checkoutRecoveryCookieName(idempotencyKey)];
      if (!checkoutGuestKey || !order.guestAccessHash || !equalHash(hash(checkoutGuestKey), order.guestAccessHash)) throw new NotFoundException('NOT_FOUND');
      this.grantGuestAccess(order._id.toString(), checkoutGuestKey, response);
    }
    this.clearCheckoutRecoveryAccess(idempotencyKey, response);
    if (order.fulfillmentStatus === 'pending' && order.expiresAt && order.expiresAt <= new Date()) {
      await this.expireUnpaidOrder(order._id, new Date());
      order = await this.orders.findById(order._id).select('+guestAccessHash').lean() as unknown as OrderWithId | null ?? order;
    }
    const payment = await this.payments.findOne({ orderId: order._id }).lean() as unknown as PaymentWithId | null;
    if (!payment) throw new ServiceUnavailableException('ORDER_PAYMENT_UNAVAILABLE');
    const linkedPayment = order.fulfillmentStatus === 'pending' && order.expiresAt && order.expiresAt > new Date()
      ? await this.ensurePayosLinkOrKeepPayment(order, payment)
      : payment;
    return { data: orderDto(order, linkedPayment) };
  }

  async retryPaymentLink(id: string, actor: RequestActor | undefined, request: AuthenticatedRequest) {
    let order = await this.findScopedOrder(id, actor, request);
    if (order.fulfillmentStatus === 'pending' && order.expiresAt && order.expiresAt <= new Date()) {
      await this.expireUnpaidOrder(order._id, new Date());
      throw new ConflictException('ORDER_EXPIRED');
    }
    const payment = await this.payments.findOne({ orderId: order._id }).lean() as unknown as PaymentWithId | null;
    if (!payment) throw new ServiceUnavailableException('ORDER_PAYMENT_UNAVAILABLE');

    let linkedPayment = payment;
    if (order.fulfillmentStatus === 'pending' && order.expiresAt && order.expiresAt > new Date()) {
      linkedPayment = await this.paymentService.ensurePayosLink(order._id) as PaymentWithId;
      if (linkedPayment.status === 'unpaid' && !linkedPayment.checkoutUrl) {
        throw new ServiceUnavailableException('PAYOS_LINK_UNAVAILABLE');
      }
    }
    return { data: orderDto(order, linkedPayment) };
  }

  async getForActor(id: string, actor: RequestActor | undefined, request: AuthenticatedRequest) {
    let order = await this.findScopedOrder(id, actor, request);
    if (order.fulfillmentStatus === 'pending' && order.expiresAt && order.expiresAt <= new Date()) {
      await this.expireUnpaidOrder(order._id, new Date());
      order = await this.findScopedOrder(id, actor, request);
    }
    const payment = await this.payments.findOne({ orderId: order._id }).lean() as unknown as PaymentWithId | null;
    return { data: orderDto(order, payment, actor?.role === 'admin') };
  }

  async expireUnpaidOrders(): Promise<void> {
    if (this.expirationSweepRunning) return;
    this.expirationSweepRunning = true;
    try {
      const now = new Date();
      let candidates: Array<{ _id: Types.ObjectId }>;
      do {
        candidates = await this.orders.aggregate<{ _id: Types.ObjectId }>([
          { $match: { fulfillmentStatus: 'pending', expiresAt: { $lte: now } } },
          {
            $lookup: {
              from: this.payments.collection.name,
              localField: '_id',
              foreignField: 'orderId',
              as: 'payment',
            },
          },
          { $unwind: '$payment' },
          {
            $match: {
              'payment.expiredAt': { $exists: false },
              $or: [
                { 'payment.status': 'unpaid' },
                { 'payment.method': { $in: ['payos', 'payos_qr'] }, 'payment.status': 'pending_verification' },
              ],
            },
          },
          { $sort: { expiresAt: 1 } },
          { $limit: 100 },
          { $project: { _id: 1 } },
        ]).exec();
        for (const candidate of candidates) await this.expireUnpaidOrder(candidate._id, now);
      } while (candidates.length === 100);
    } catch (error) {
      this.logger.error('Could not expire unpaid orders', error instanceof Error ? error.stack : undefined);
    } finally {
      this.expirationSweepRunning = false;
    }
  }

  async getNextPendingOrderExpiry(): Promise<Date | null> {
    const [next] = await this.orders.aggregate<{ expiresAt: Date }>([
      { $match: { fulfillmentStatus: 'pending', expiresAt: { $type: 'date' } } },
      {
        $lookup: {
          from: this.payments.collection.name,
          localField: '_id',
          foreignField: 'orderId',
          as: 'payment',
        },
      },
      { $unwind: '$payment' },
      {
        $match: {
          'payment.expiredAt': { $exists: false },
          $or: [
            { 'payment.status': 'unpaid' },
            { 'payment.method': { $in: ['payos', 'payos_qr'] }, 'payment.status': 'pending_verification' },
          ],
        },
      },
      { $sort: { expiresAt: 1 } },
      { $limit: 1 },
      { $project: { _id: 0, expiresAt: 1 } },
    ]).exec();
    return next?.expiresAt ?? null;
  }

  private async expireUnpaidOrder(orderId: Types.ObjectId, now: Date): Promise<boolean> {
    const session = await this.connection.startSession();
    let expired = false;
    try {
      await session.withTransaction(async () => {
        expired = false;
        const order = await this.orders.findOne({
          _id: orderId,
          fulfillmentStatus: 'pending',
          expiresAt: { $lte: now },
        }).session(session);
        if (!order) return;
        const payment = await this.payments.findOne({
          orderId: order._id,
          expiredAt: { $exists: false },
          $or: [
            { status: 'unpaid' },
            { method: { $in: ['payos', 'payos_qr'] }, status: 'pending_verification' },
          ],
        }).session(session);
        if (!payment) return;

        payment.expiredAt = now;
        payment.history.push({
          status: payment.status,
          note: payment.method === 'payos' || payment.method === 'payos_qr'
            ? 'PayOS order window expired after 15 minutes; order cancelled and reserved stock released. Any unverified provider payment requires manual follow-up.'
            : 'Payment window expired after 15 minutes; order cancelled and reserved stock released.',
          at: now,
        });
        await payment.save({ session });

        order.fulfillmentStatus = 'cancelled';
        order.cancelledAt = now;
        order.statusHistory.push({
          from: 'pending',
          to: 'cancelled',
          reason: 'Order expired 15 minutes after creation; reserved inventory released.',
          at: now,
        });
        for (const line of order.items) {
          await this.products.updateOne({ _id: line.productId }, { $inc: { stock: line.quantity } }, { session });
        }
        await order.save({ session });
        expired = true;
      });
    } finally {
      await session.endSession();
    }
    return expired;
  }

  async listMine(actor: RequestActor, query: PaginationQuery) {
    const filter = { userId: new Types.ObjectId(actor.id) };
    const [rows, total] = await Promise.all([
      this.orders.find(filter).sort({ createdAt: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.orders.countDocuments(filter),
    ]);
    const data = [];
    for (const row of rows) {
      const payment = await this.payments.findOne({ orderId: row._id }).lean() as unknown as PaymentWithId | null;
      data.push(orderDto(row as unknown as OrderWithId, payment));
    }
    return { data, meta: toMeta(query.page, query.limit, total) };
  }

  async adminList(query: AdminOrderQuery) {
    const orderFilter: Record<string, unknown> = {};
    if (query.fulfillmentStatus) orderFilter.fulfillmentStatus = query.fulfillmentStatus;
    if (query.q) {
      const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      orderFilter.$or = [{ orderNumber: new RegExp(escaped, 'i') }, { 'customer.email': new RegExp(escaped, 'i') }, { 'customer.name': new RegExp(escaped, 'i') }];
    }
    if (query.paymentStatus) {
      const paymentRows = await this.payments.find({ status: query.paymentStatus as Payment['status'] }).select('orderId').lean();
      orderFilter._id = { $in: paymentRows.map((row) => row.orderId) };
    }
    const [rows, total] = await Promise.all([
      this.orders.find(orderFilter).sort({ createdAt: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.orders.countDocuments(orderFilter),
    ]);
    const data = [];
    for (const row of rows) {
      const payment = await this.payments.findOne({ orderId: row._id }).lean() as unknown as PaymentWithId | null;
      data.push(orderDto(row as unknown as OrderWithId, payment, true));
    }
    return { data, meta: toMeta(query.page, query.limit, total) };
  }

  async adminDetail(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const order = await this.orders.findById(id).lean() as unknown as OrderWithId | null;
    if (!order) throw new NotFoundException('NOT_FOUND');
    const payment = await this.payments.findOne({ orderId: order._id }).lean() as unknown as PaymentWithId | null;
    return { data: orderDto(order, payment, true) };
  }

  async updateStatus(id: string, input: UpdateOrderStatusDto, actor: RequestActor, requestId?: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');

    if (input.status === 'cancelled') {
      const order = await this.orders.findById(id).lean() as unknown as OrderWithId | null;
      if (!order) throw new NotFoundException('NOT_FOUND');
      const payment = await this.payments.findOne({ orderId: order._id }).lean() as unknown as PaymentWithId | null;
      if (!payment) throw new NotFoundException('NOT_FOUND');

      // Cancel the remote PayOS link before releasing reserved inventory. If PayOS
      // says the link is paid or its status cannot be confirmed, leave the order intact.
      if (
        order.fulfillmentStatus === 'pending'
        && payment.status === 'unpaid'
        && (payment.method === 'payos' || payment.method === 'payos_qr')
        && payment.payosOrderCode
      ) {
        await this.paymentService.cancelPayosLink(payment.payosOrderCode, input.reason);
      }
    }

    const session = await this.connection.startSession();
    const result: { orderId?: Types.ObjectId } = {};
    try {
      await session.withTransaction(async () => {
        const order = await this.orders.findById(id).session(session);
        if (!order) throw new NotFoundException('NOT_FOUND');
        const payment = await this.payments.findOne({ orderId: order._id }).session(session);
        if (!payment) throw new NotFoundException('NOT_FOUND');
        const current = order.fulfillmentStatus;
        const next = input.status;
        if (!canTransitionFulfillment(current, next, payment.status)) {
          if (current === 'pending' && next === 'confirmed' && payment.status !== 'paid') throw new ConflictException('PAYMENT_NOT_VERIFIED');
          throw new ConflictException('INVALID_STATUS_TRANSITION');
        }
        if (next === 'cancelled' && payment.status !== 'unpaid') throw new ConflictException('PAYMENT_REQUIRES_MANUAL_RESOLUTION');
        order.fulfillmentStatus = next;
        order.statusHistory.push({ from: current, to: next, actorId: new Types.ObjectId(actor.id), reason: input.reason, at: new Date() });
        if (next === 'cancelled') {
          order.cancelledAt = new Date();
          for (const line of order.items) await this.products.updateOne({ _id: line.productId }, { $inc: { stock: line.quantity } }, { session });
        }
        await order.save({ session });
        await this.audits.create([{
          actorId: new Types.ObjectId(actor.id), action: 'order.status', targetType: 'order', targetId: order._id,
          reason: input.reason, before: { fulfillmentStatus: current }, after: { fulfillmentStatus: next }, requestId,
        }], { session });
        result.orderId = order._id;
      });
    } finally { await session.endSession(); }
    if (!result.orderId) throw new NotFoundException('NOT_FOUND');
    const updatedOrder = await this.orders.findById(result.orderId).lean() as unknown as OrderWithId | null;
    if (!updatedOrder) throw new NotFoundException('NOT_FOUND');
    const payment = await this.payments.findOne({ orderId: result.orderId }).lean() as unknown as PaymentWithId | null;
    return { data: orderDto(updatedOrder, payment, true) };
  }

  async overview() {
    const all = await this.orders.find().select('fulfillmentStatus subtotal').lean();
    const payments = await this.payments.find({ status: 'paid' }).select('orderId').lean();
    const paidIds = new Set(payments.map((payment) => payment.orderId.toString()));
    return {
      totalOrders: all.length,
      pendingOrders: all.filter((order) => ['pending', 'confirmed', 'packing'].includes(order.fulfillmentStatus)).length,
      completedOrders: all.filter((order) => order.fulfillmentStatus === 'completed').length,
      paidMerchandiseSubtotal: all.filter((order) => paidIds.has(order._id.toString())).reduce((sum, order) => sum + order.subtotal, 0),
    };
  }

  async listCustomerSummaries(query: PaginationQuery) {
    const guestRows = await this.guestCustomers.find().select('name email phone createdAt lastOrderAt').lean() as unknown as CustomerRow[];
    const [registered, guests, stats] = await Promise.all([
      this.users.find({ role: 'customer' }).select('name email phone role createdAt').lean() as unknown as Promise<CustomerRow[]>,
      Promise.resolve(guestRows),
      this.orders.aggregate([
        { $lookup: { from: 'payments', localField: '_id', foreignField: 'orderId', as: 'payment' } },
        { $unwind: { path: '$payment', preserveNullAndEmptyArrays: true } },
        { $group: {
          _id: { $ifNull: ['$userId', '$guestCustomerId'] },
          orderCount: { $sum: 1 },
          paidSubtotal: { $sum: { $cond: [{ $eq: ['$payment.status', 'paid'] }, '$subtotal', 0] } },
        } },
      ]),
    ]);
    const byId = new Map(stats.map((row: { _id: Types.ObjectId; orderCount: number; paidSubtotal: number }) => [row._id.toString(), row]));
    const entries = [
      ...registered.map((user) => {
        const stat = byId.get(user._id.toString());
        return { id: user._id.toString(), name: user.name, email: user.email, phone: user.phone, accountType: 'member', createdAt: user.createdAt, orderCount: stat?.orderCount ?? 0, paidSubtotal: stat?.paidSubtotal ?? 0 };
      }),
      ...guests.map((guest) => {
        const stat = byId.get(guest._id.toString());
        return { id: guest._id.toString(), name: guest.name, email: guest.email, phone: guest.phone, accountType: 'guest', createdAt: guest.createdAt, orderCount: stat?.orderCount ?? 0, paidSubtotal: stat?.paidSubtotal ?? 0 };
      }),
    ].sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
    const total = entries.length;
    const data = entries.slice((query.page - 1) * query.limit, query.page * query.limit);
    return { data, meta: toMeta(query.page, query.limit, total) };
  }

  async customerDetail(id: string, query: PaginationQuery) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const user = await this.users.findOne({ _id: id, role: 'customer' }).select('name email phone role createdAt').lean() as unknown as CustomerRow | null;
    const guest = user ? null : await this.guestCustomers.findById(id).select('name email phone createdAt lastOrderAt').lean() as unknown as CustomerRow | null;
    const customer = user ?? guest;
    if (!customer) throw new NotFoundException('NOT_FOUND');
    const filter = user ? { userId: new Types.ObjectId(id) } : { guestCustomerId: new Types.ObjectId(id) };
    const [orders, total] = await Promise.all([
      this.orders.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.orders.countDocuments(filter),
    ]);
    const data = [];
    for (const order of orders) {
      const payment = await this.payments.findOne({ orderId: order._id }).lean() as unknown as PaymentWithId | null;
      data.push(orderDto(order as unknown as OrderWithId, payment, true));
    }
    return { data: { id: customer._id.toString(), name: customer.name, email: customer.email, phone: customer.phone, accountType: user ? 'member' : 'guest', orders: data, meta: toMeta(query.page, query.limit, total) } };
  }

  private async findScopedOrder(id: string, actor: RequestActor | undefined, request: AuthenticatedRequest): Promise<OrderWithId> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const order = await this.orders.findById(id).select('+guestAccessHash').lean() as unknown as OrderWithId | null;
    if (!order) throw new NotFoundException('NOT_FOUND');
    if (actor?.role === 'admin' || (actor && order.userId?.toString() === actor.id)) return order;
    if (actor && order.userId) throw new NotFoundException('NOT_FOUND');
    const raw = request.cookies?.[`guest_order_${order._id.toString()}`] as string | undefined;
    if (!raw || !order.guestAccessHash || !equalHash(hash(raw), order.guestAccessHash)) throw new NotFoundException('NOT_FOUND');
    return order;
  }

  private grantGuestAccess(orderId: string, key: string, response: import('express').Response): void {
    response.cookie(`guest_order_${orderId}`, key, {
      httpOnly: true, ...cookiePolicy(this.config), path: `/api/v1/orders/${orderId}`, maxAge: 90 * 86_400_000,
    });
  }

  private checkoutRecoveryCookieName(idempotencyKey: string): string {
    return `guest_checkout_recovery_${idempotencyKey}`;
  }

  private grantCheckoutRecoveryAccess(idempotencyKey: string, key: string, response: import('express').Response): void {
    response.cookie(this.checkoutRecoveryCookieName(idempotencyKey), key, {
      httpOnly: true, ...cookiePolicy(this.config), path: '/api/v1/orders/checkout', maxAge: 30 * 60_000,
    });
  }

  private clearCheckoutRecoveryAccess(idempotencyKey: string, response: import('express').Response): void {
    response.clearCookie(this.checkoutRecoveryCookieName(idempotencyKey), {
      ...cookiePolicy(this.config), path: '/api/v1/orders/checkout',
    });
  }

  private async ensurePayosLinkOrKeepPayment(order: OrderWithId, payment: PaymentWithId): Promise<PaymentWithId> {
    try {
      return await this.paymentService.ensurePayosLink(order._id) as PaymentWithId;
    } catch (error) {
      if (!(error instanceof ServiceUnavailableException)) throw error;
      this.logger.warn(`PayOS link unavailable for saved order ${order.orderNumber}; the customer can retry without creating another order`);
      return payment;
    }
  }

  private isDuplicateKey(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: number }).code === 11000;
  }
}
