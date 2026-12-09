import { createHash, timingSafeEqual } from 'node:crypto';
import { ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, ClientSession, Model, Types } from 'mongoose';
import { AuditLog, Order, Payment } from '../../database/schemas';
import { AuthenticatedRequest, RequestActor } from '../../common/auth';
import { VerifyPaymentDto } from './payments.dto';

export interface BankInstruction {
  bankName: string;
  bankBin: string;
  accountNumber: string;
  accountName: string;
  qrUrl: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectModel(Payment.name) private readonly payments: Model<Payment>,
    @InjectModel(Order.name) private readonly orders: Model<Order>,
    @InjectModel(AuditLog.name) private readonly audits: Model<AuditLog>,
    @InjectConnection() private readonly connection: Connection,
    private readonly config: ConfigService,
  ) {}

  buildBankInstruction(amount: number, transferMemo: string): BankInstruction {
    const bankName = this.config.get<string>('BANK_NAME');
    const bankBin = this.config.get<string>('BANK_BIN');
    const accountNumber = this.config.get<string>('BANK_ACCOUNT_NUMBER');
    const accountName = this.config.get<string>('BANK_ACCOUNT_NAME');
    const template = this.config.get<string>('PAYMENT_QR_URL_TEMPLATE');
    if (!bankName || !bankBin || !accountNumber || !accountName || !template || !template.includes('{amount}') || !template.includes('{memo}')) {
      throw new ServiceUnavailableException('PAYMENT_NOT_CONFIGURED');
    }
    const replacements: Record<string, string> = {
      bin: bankBin,
      accountNumber,
      accountName,
      amount: String(amount),
      memo: transferMemo,
    };
    const qrUrl = template.replace(/\{(bin|accountNumber|accountName|amount|memo)\}/g, (_match, key: string) => encodeURIComponent(replacements[key]));
    let parsed: URL;
    try { parsed = new URL(qrUrl); } catch { throw new ServiceUnavailableException('PAYMENT_NOT_CONFIGURED'); }
    if (parsed.protocol !== 'https:' || /\{[^}]+\}/.test(qrUrl)) throw new ServiceUnavailableException('PAYMENT_NOT_CONFIGURED');
    return { bankName, bankBin, accountNumber, accountName, qrUrl };
  }

  async createPayment(orderId: Types.ObjectId, expectedAmount: number, transferMemo: string, session: ClientSession, bankInstructionSnapshot: BankInstruction): Promise<Payment> {
    const [payment] = await this.payments.create([{
      orderId,
      method: 'bank_transfer_qr',
      status: 'unpaid',
      expectedAmount,
      transferMemo,
      bankInstructionSnapshot,
      history: [{ status: 'unpaid', note: 'Order created; awaiting buyer transfer.' }],
    }], { session });
    return payment;
  }

  async getForOrder(orderId: Types.ObjectId | string) {
    return this.payments.findOne({ orderId }).lean();
  }

  async reportTransfer(orderIdValue: string, actor: RequestActor | undefined, request: AuthenticatedRequest) {
    if (!Types.ObjectId.isValid(orderIdValue)) throw new NotFoundException('NOT_FOUND');
    const order = await this.orders.findById(orderIdValue).select('+guestAccessHash').lean();
    if (!order) throw new NotFoundException('NOT_FOUND');
    this.assertOrderAccess(order as unknown as Order & { _id: Types.ObjectId; guestAccessHash?: string }, actor, request);

    const payment = await this.payments.findOne({ orderId: order._id });
    if (!payment) throw new NotFoundException('NOT_FOUND');
    if (payment.status === 'paid' || payment.status === 'pending_verification') {
      return { data: this.paymentDto(payment) };
    }
    if (payment.expiredAt || order.fulfillmentStatus !== 'pending' || (order.expiresAt && order.expiresAt <= new Date())) {
      throw new ConflictException('ORDER_EXPIRED');
    }
    let expired = false;
    const session = await this.connection.startSession();
    try {
      await session.withTransaction(async () => {
        expired = false;
        const currentOrder = await this.orders.findById(order._id).session(session);
        const currentPayment = await this.payments.findById(payment._id).session(session);
        if (!currentOrder || !currentPayment) throw new NotFoundException('NOT_FOUND');
        if (currentPayment.status === 'paid' || currentPayment.status === 'pending_verification') return;
        if (currentPayment.expiredAt || currentOrder.fulfillmentStatus !== 'pending' || (currentOrder.expiresAt && currentOrder.expiresAt <= new Date())) {
          expired = true;
          return;
        }
        currentPayment.status = 'pending_verification';
        currentPayment.buyerReportedAt = new Date();
        currentPayment.history.push({
          status: 'pending_verification',
          ...(actor ? { actorId: new Types.ObjectId(actor.id) } : {}),
          note: 'Buyer reported transfer submitted; manual check required.',
          at: new Date(),
        });
        await currentPayment.save({ session });
      });
    } finally { await session.endSession(); }
    if (expired) throw new ConflictException('ORDER_EXPIRED');
    const updated = await this.payments.findById(payment._id).lean();
    if (!updated || updated.expiredAt) throw new ConflictException('ORDER_EXPIRED');
    return { data: this.paymentDto(updated as unknown as Payment) };
  }

  async verifyPayment(orderIdValue: string, input: VerifyPaymentDto, actor: RequestActor, requestId?: string) {
    if (!Types.ObjectId.isValid(orderIdValue)) throw new NotFoundException('NOT_FOUND');
    let mismatch = false;
    let saved = false;
    const session = await this.connection.startSession();
    try {
      await session.withTransaction(async () => {
        const payment = await this.payments.findOne({ orderId: orderIdValue }).session(session);
        if (!payment) throw new NotFoundException('NOT_FOUND');
        if (payment.status === 'paid') {
          if (payment.amountPaid === input.amountPaid && payment.transactionReference === input.transactionReference) {
            saved = true;
            return;
          }
          throw new ConflictException('PAYMENT_ALREADY_VERIFIED');
        }
        if (payment.status !== 'pending_verification') throw new ConflictException('PAYMENT_NOT_REPORTED');
        const actorId = new Types.ObjectId(actor.id);
        if (input.amountPaid !== payment.expectedAmount) {
          payment.history.push({
            status: payment.status,
            actorId,
            amount: input.amountPaid,
            transactionReference: input.transactionReference,
            note: 'Amount mismatch; payment remains pending verification.',
            at: new Date(),
          });
          payment.verificationNote = input.note;
          await payment.save({ session });
          await this.audits.create([{
            actorId, action: 'payment.mismatch', targetType: 'order', targetId: payment.orderId,
            reason: input.note, after: { expectedAmount: payment.expectedAmount, amountPaid: input.amountPaid }, requestId,
          }], { session });
          mismatch = true;
          saved = true;
          return;
        }
        payment.status = 'paid';
        payment.amountPaid = input.amountPaid;
        payment.transactionReference = input.transactionReference;
        payment.verificationNote = input.note;
        payment.verifiedBy = actorId;
        payment.verifiedAt = new Date();
        payment.history.push({ status: 'paid', actorId, amount: input.amountPaid, transactionReference: input.transactionReference, note: input.note, at: new Date() });
        await payment.save({ session });
        await this.audits.create([{
          actorId, action: 'payment.verify', targetType: 'order', targetId: payment.orderId,
          reason: input.note, before: { status: 'pending_verification' }, after: { status: 'paid', amountPaid: input.amountPaid, transactionReference: input.transactionReference }, requestId,
        }], { session });
        saved = true;
      });
    } finally { await session.endSession(); }
    if (mismatch) throw new ConflictException('PAYMENT_AMOUNT_MISMATCH');
    if (!saved) throw new NotFoundException('NOT_FOUND');
    const updated = await this.payments.findOne({ orderId: orderIdValue }).lean() as unknown as (Payment & { _id: Types.ObjectId }) | null;
    if (!updated) throw new NotFoundException('NOT_FOUND');
    return { data: this.paymentDto(updated, true) };
  }

  async adminListPending(page: number, limit: number) {
    const filter = { status: 'pending_verification' as const };
    const [rows, total] = await Promise.all([
      this.payments.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      this.payments.countDocuments(filter),
    ]);
    return { rows, total };
  }

  private paymentDto(payment: Payment | (Payment & { _id: Types.ObjectId }), includeInternalDetails = false) {
    const item = payment as unknown as Payment & { _id: Types.ObjectId };
    return {
      id: item._id?.toString(),
      orderId: item.orderId.toString(),
      method: item.method,
      status: item.status,
      expectedAmount: item.expectedAmount,
      amountPaid: item.amountPaid,
      transferMemo: item.transferMemo,
      bank: item.bankInstructionSnapshot,
      buyerReportedAt: item.buyerReportedAt,
      expiredAt: item.expiredAt,
      verifiedAt: item.verifiedAt,
      ...(includeInternalDetails ? {
        transactionReference: item.transactionReference,
        verificationNote: item.verificationNote,
        history: item.history.map(({ actorId: _actorId, ...event }) => event),
      } : {}),
    };
  }

  private assertOrderAccess(order: Order & { _id: Types.ObjectId; guestAccessHash?: string }, actor: RequestActor | undefined, request: AuthenticatedRequest): void {
    if (actor?.role === 'admin') return;
    if (actor && order.userId?.toString() === actor.id) return;
    if (actor && order.userId) throw new NotFoundException('NOT_FOUND');
    const cookieName = `guest_order_${order._id.toString()}`;
    const raw = request.cookies?.[cookieName] as string | undefined;
    const stored = order.guestAccessHash;
    if (!raw || !stored) throw new NotFoundException('NOT_FOUND');
    const candidate = createHash('sha256').update(raw).digest('hex');
    const a = Buffer.from(candidate);
    const b = Buffer.from(stored);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new NotFoundException('NOT_FOUND');
  }
}
