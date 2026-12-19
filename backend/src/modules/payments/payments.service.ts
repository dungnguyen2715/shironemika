import { createHash, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, ClientSession, Model, Types } from 'mongoose';
import { APIError, NotFoundError, PayOS, type CreatePaymentLinkResponse, type PaymentLink, type Webhook } from '@payos/node';
import { AuditLog, Order, Payment, PaymentSequence } from '../../database/schemas';
import { AuthenticatedRequest, RequestActor } from '../../common/auth';
import { VerifyPaymentDto } from './payments.dto';
import { NotificationsService } from '../notifications/notifications.service';

export interface BankInstruction {
  bankName: string;
  bankBin: string;
  accountNumber: string;
  accountName: string;
  qrUrl: string;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private payosClient?: PayOS;

  constructor(
    @InjectModel(Payment.name) private readonly payments: Model<Payment>,
    @InjectModel(Order.name) private readonly orders: Model<Order>,
    @InjectModel(PaymentSequence.name) private readonly paymentSequences: Model<PaymentSequence>,
    @InjectModel(AuditLog.name) private readonly audits: Model<AuditLog>,
    @InjectConnection() private readonly connection: Connection,
    private readonly config: ConfigService,
    private readonly notifications: NotificationsService,
  ) {}

  async allocatePayosOrderCode(): Promise<{ orderCode: number; transferMemo: string }> {
    this.getPayosClient();
    const sequenceId = 'payos_order_code';
    try {
      await this.paymentSequences.updateOne(
        { _id: sequenceId },
        { $setOnInsert: { value: Math.floor(Date.now() / 1000) * 100 + randomInt(0, 100) } },
        { upsert: true },
      );
    } catch (error) {
      if (!this.isDuplicateKey(error)) throw error;
    }
    const sequence = await this.paymentSequences.findOneAndUpdate(
      { _id: sequenceId },
      { $inc: { value: 1 } },
      { new: true },
    ).lean() as unknown as PaymentSequence | null;
    if (!sequence || !Number.isSafeInteger(sequence.value) || sequence.value <= 0) {
      throw new ServiceUnavailableException('PAYOS_ORDER_CODE_UNAVAILABLE');
    }
    const transferMemo = `M${sequence.value.toString(36).toUpperCase()}`;
    if (transferMemo.length > 9) throw new ServiceUnavailableException('PAYOS_ORDER_CODE_UNAVAILABLE');
    return { orderCode: sequence.value, transferMemo };
  }

  async ensurePayosLink(orderIdValue: string | Types.ObjectId): Promise<Payment> {
    const orderId = typeof orderIdValue === 'string' ? new Types.ObjectId(orderIdValue) : orderIdValue;
    const [order, payment] = await Promise.all([
      this.orders.findById(orderId).lean(),
      this.payments.findOne({ orderId }).lean(),
    ]);
    if (!order || !payment) throw new NotFoundException('NOT_FOUND');
    if (payment.method !== 'payos' && payment.method !== 'payos_qr') return payment as unknown as Payment;
    const now = new Date();
    if (payment.status !== 'unpaid') return payment as unknown as Payment;
    if (payment.expiredAt || order.fulfillmentStatus !== 'pending' || !order.expiresAt || order.expiresAt <= now) {
      throw new ConflictException('ORDER_EXPIRED');
    }
    if (payment.checkoutUrl) return payment as unknown as Payment;
    if (!payment.payosOrderCode) throw new ServiceUnavailableException('PAYOS_ORDER_CODE_UNAVAILABLE');

    const owner = randomUUID();
    const lock = await this.payments.findOneAndUpdate(
      {
        _id: payment._id,
        checkoutUrl: { $exists: false },
        $or: [
          { payosLinkLockUntil: { $exists: false } },
          { payosLinkLockUntil: { $lte: now } },
        ],
      },
      { $set: { payosLinkOwner: owner, payosLinkLockUntil: new Date(now.getTime() + 90_000) } },
      { new: true },
    ).lean();

    if (!lock) {
      for (let attempt = 0; attempt < 10; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        const current = await this.payments.findById(payment._id).lean();
        if (current?.checkoutUrl) return current as unknown as Payment;
      }
      throw new ServiceUnavailableException('PAYOS_LINK_IN_PROGRESS');
    }

    try {
      const [freshOrder, freshPayment] = await Promise.all([
        this.orders.findById(orderId).lean(),
        this.payments.findById(payment._id).lean(),
      ]);
      if (!freshOrder || !freshPayment) throw new NotFoundException('NOT_FOUND');
      if (freshPayment.checkoutUrl) return freshPayment as unknown as Payment;
      if (freshPayment.status !== 'unpaid' || freshPayment.expiredAt || freshOrder.fulfillmentStatus !== 'pending' || !freshOrder.expiresAt || freshOrder.expiresAt <= new Date()) {
        throw new ConflictException('ORDER_EXPIRED');
      }

      const payos = this.getPayosClient();
      const returnUrl = freshPayment.payosReturnUrl ?? this.buildCheckoutReturnUrl(orderId.toString(), 'return');
      const cancelUrl = freshPayment.payosCancelUrl ?? this.buildCheckoutReturnUrl(orderId.toString(), 'cancel');
      const savedReturnUrls = await this.payments.updateOne(
        { _id: payment._id, payosLinkOwner: owner },
        { $set: { payosReturnUrl: returnUrl, payosCancelUrl: cancelUrl } },
      );
      if (savedReturnUrls.matchedCount !== 1) throw new ServiceUnavailableException('PAYOS_LINK_LOCK_LOST');
      let response = await this.findPayosLink(payos, freshPayment.payosOrderCode!);
      if (!response) {
        try {
          response = await payos.paymentRequests.create({
            orderCode: freshPayment.payosOrderCode!,
            amount: freshOrder.subtotal,
            description: freshPayment.transferMemo,
            items: freshOrder.items.map((item) => ({
              name: item.name.vi.trim().slice(0, 100) || 'Merchandise',
              quantity: item.quantity,
              price: item.unitPrice,
            })),
            buyerName: freshOrder.customer.name,
            buyerEmail: freshOrder.customer.email,
            buyerPhone: freshOrder.customer.phone,
            buyerAddress: `${freshOrder.shippingAddress.addressDetail}, ${freshOrder.shippingAddress.ward}, ${freshOrder.shippingAddress.province}`.slice(0, 255),
            returnUrl,
            cancelUrl,
            expiredAt: Math.floor(freshOrder.expiresAt.getTime() / 1000),
          }, { maxRetries: 0 });
        } catch (createError) {
          this.logger.warn(`PayOS payment-link create failed for order ${orderId.toString()} (${this.payosErrorDiagnostic(createError)})`);
          // The provider may have created the link even if the response was lost. Query by our
          // stable orderCode before returning an error so the same checkout can be recovered.
          for (let attempt = 0; attempt < 3 && !response; attempt += 1) {
            await new Promise((resolve) => setTimeout(resolve, 250));
            try { response = await this.findPayosLink(payos, freshPayment.payosOrderCode!); }
            catch { /* Preserve the original create error if PayOS is still unavailable. */ }
          }
          if (!response) throw createError;
        }
      }

      const link = this.normalizePayosLink(response);
      const saved = await this.payments.updateOne(
        { _id: payment._id, payosLinkOwner: owner, checkoutUrl: { $exists: false } },
        {
          $set: {
            paymentLinkId: link.paymentLinkId,
            checkoutUrl: link.checkoutUrl,
            ...(link.qrCode ? { payosQrCode: link.qrCode } : {}),
            ...(link.bankBin ? { payosBankBin: link.bankBin } : {}),
            ...(link.accountNumber ? { payosAccountNumber: link.accountNumber } : {}),
            ...(link.accountName ? { payosAccountName: link.accountName } : {}),
          },
          $unset: { payosLinkOwner: '', payosLinkLockUntil: '' },
        },
      );
      if (saved.modifiedCount !== 1) {
        const current = await this.payments.findById(payment._id).lean();
        if (current?.checkoutUrl) return current as unknown as Payment;
        throw new ServiceUnavailableException('PAYOS_LINK_SAVE_FAILED');
      }
      const updated = await this.payments.findById(payment._id).lean();
      if (!updated) throw new ServiceUnavailableException('PAYOS_LINK_SAVE_FAILED');
      return updated as unknown as Payment;
    } catch (error) {
      if (error instanceof ConflictException || error instanceof NotFoundException || error instanceof ServiceUnavailableException) throw error;
      const providerDiagnostic = this.payosErrorDiagnostic(error);
      this.logger.warn(`PayOS payment-link request failed for order ${orderId.toString()} (${providerDiagnostic})`);
      throw new ServiceUnavailableException('PAYOS_LINK_UNAVAILABLE');
    } finally {
      await this.payments.updateOne(
        { _id: payment._id, payosLinkOwner: owner },
        { $unset: { payosLinkOwner: '', payosLinkLockUntil: '' } },
      ).catch(() => undefined);
    }
  }

  async cancelPayosLink(orderCode: number, reason: string): Promise<void> {
    const payos = this.getPayosClient();
    let link: PaymentLink | CreatePaymentLinkResponse | null;
    try {
      link = await this.findPayosLink(payos, orderCode);
    } catch {
      throw new ServiceUnavailableException('PAYOS_LINK_STATUS_UNAVAILABLE');
    }

    if (!link || link.status === 'CANCELLED' || link.status === 'EXPIRED' || link.status === 'FAILED') return;
    if (link.status === 'PAID') throw new ConflictException('PAYMENT_ALREADY_PAID');
    if (link.status !== 'PENDING') throw new ConflictException('PAYMENT_REQUIRES_MANUAL_RESOLUTION');

    try {
      const result = await payos.paymentRequests.cancel(orderCode, reason.trim().slice(0, 255), { maxRetries: 0 });
      if (result.status === 'CANCELLED' || result.status === 'EXPIRED') return;
      if (result.status === 'PAID') throw new ConflictException('PAYMENT_ALREADY_PAID');
      throw new ServiceUnavailableException('PAYOS_LINK_CANCELLATION_UNCONFIRMED');
    } catch (error) {
      if (error instanceof ConflictException || error instanceof ServiceUnavailableException) throw error;

      // The cancellation request may have reached PayOS even if its response was lost.
      // Re-read the link before deciding whether the local order can safely be cancelled.
      let latest: PaymentLink | CreatePaymentLinkResponse | null;
      try {
        latest = await this.findPayosLink(payos, orderCode);
      } catch {
        throw new ServiceUnavailableException('PAYOS_LINK_CANCELLATION_UNCONFIRMED');
      }
      if (!latest || latest.status === 'CANCELLED' || latest.status === 'EXPIRED' || latest.status === 'FAILED') return;
      if (latest.status === 'PAID') throw new ConflictException('PAYMENT_ALREADY_PAID');
      throw new ServiceUnavailableException('PAYOS_LINK_CANCELLATION_UNCONFIRMED');
    }
  }

  async handlePayosWebhook(payload: Webhook): Promise<{ code: string; desc: string }> {
    const payos = this.getPayosClient();
    let data: Awaited<ReturnType<PayOS['webhooks']['verify']>>;
    try {
      data = await payos.webhooks.verify(payload);
    } catch {
      throw new BadRequestException('PAYOS_WEBHOOK_INVALID');
    }

    // PayOS also sends a signed sample webhook while a merchant registers its webhook URL.
    // Acknowledge valid notifications for unknown order codes so validation can complete.
    if (payload.success !== true || payload.code !== '00' || data.code !== '00') return { code: '00', desc: 'success' };
    const session = await this.connection.startSession();
    try {
      await session.withTransaction(async () => {
        const payment = await this.payments.findOne({ payosOrderCode: data.orderCode }).session(session);
        if (!payment || payment.status === 'paid' || payment.transactionReference === data.reference) return;
        const order = await this.orders.findById(payment.orderId).session(session);
        if (!order) return;

        const now = new Date();
        const amountMatches = data.amount === payment.expectedAmount && data.currency === 'VND';
        const linkMatches = !payment.paymentLinkId || payment.paymentLinkId === data.paymentLinkId;
        const descriptionMatches = data.description === payment.transferMemo;
        const orderIsPayable = !payment.expiredAt && order.fulfillmentStatus === 'pending' && Boolean(order.expiresAt && order.expiresAt > now);
        const verified = amountMatches && linkMatches && descriptionMatches && orderIsPayable;

        payment.amountPaid = data.amount;
        payment.transactionReference = data.reference;
        payment.paymentLinkId ??= data.paymentLinkId;
        if (verified) {
          payment.status = 'paid';
          payment.verifiedAt = now;
          payment.history.push({
            status: 'paid', amount: data.amount, transactionReference: data.reference,
            note: 'PayOS webhook signature, order code, amount, currency, and order window verified.', at: now,
          });
          await this.notifications.enqueueOrderPaidEmail(order._id, session);
        } else {
          payment.status = 'pending_verification';
          payment.buyerReportedAt ??= now;
          const note = !amountMatches
            ? 'PayOS reported an amount or currency mismatch; manual review required.'
            : !linkMatches
              ? 'PayOS payment-link ID mismatch; manual review required.'
              : !descriptionMatches
                ? 'PayOS payment description mismatch; manual review required.'
                : 'PayOS reported payment after the order expired or was cancelled; manual resolution required.';
          payment.history.push({
            status: 'pending_verification', amount: data.amount, transactionReference: data.reference, note, at: now,
          });
        }
        await payment.save({ session });
      });
    } finally {
      await session.endSession();
    }
    return { code: '00', desc: 'success' };
  }

  private getPayosClient(): PayOS {
    if (this.payosClient) return this.payosClient;
    const clientId = this.config.get<string>('PAYOS_CLIENT_ID')?.trim();
    const apiKey = this.config.get<string>('PAYOS_API_KEY')?.trim();
    const checksumKey = this.config.get<string>('PAYOS_CHECKSUM_KEY')?.trim();
    if (!clientId || !apiKey || !checksumKey) throw new ServiceUnavailableException('PAYOS_NOT_CONFIGURED');
    this.payosClient = new PayOS({
      clientId,
      apiKey,
      checksumKey,
      maxRetries: 0,
      timeout: 20_000,
      fetch: (input, init) => this.fetchPayos(input, init),
    });
    return this.payosClient;
  }

  private async fetchPayos(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    try {
      return await globalThis.fetch(input, init);
    } catch (error) {
      const errorName = error instanceof Error ? error.name : typeof error;
      const cause = typeof error === 'object' && error !== null && 'cause' in error
        ? (error as { cause?: unknown }).cause
        : undefined;
      const causeRecord = typeof cause === 'object' && cause !== null
        ? cause as { name?: unknown; code?: unknown }
        : undefined;
      const causeName = typeof causeRecord?.name === 'string' ? causeRecord.name : 'unknown';
      const causeCode = typeof causeRecord?.code === 'string'
        ? causeRecord.code.replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 40) || 'unknown'
        : 'unknown';
      this.logger.warn(`PayOS fetch failed before HTTP response (type=${errorName}, cause=${causeName}, code=${causeCode})`);
      throw error;
    }
  }

  private async findPayosLink(payos: PayOS, orderCode: number): Promise<PaymentLink | CreatePaymentLinkResponse | null> {
    try { return await payos.paymentRequests.get(orderCode, { maxRetries: 0 }); }
    catch (error) {
      if (error instanceof NotFoundError) return null;
      // PayOS can report a missing payment request as HTTP 200 with this API error envelope.
      // Treat only this specific response as a cache miss so ensurePayosLink proceeds to create it.
      if (error instanceof APIError
        && error.status === 200
        && error.code === '101'
        && error.desc?.trim() === 'Mã thanh toán không tồn tại') {
        return null;
      }
      if (error instanceof APIError) {
        this.logger.warn(`PayOS payment-link lookup failed for orderCode ${orderCode} (${this.payosErrorDiagnostic(error)})`);
      }
      throw error;
    }
  }

  private payosErrorDiagnostic(error: unknown): string {
    if (!(error instanceof APIError)) return `type=${error instanceof Error ? error.name : 'UnknownError'}`;
    const description = error.desc?.replace(/[\r\n\t]+/g, ' ').replace(/"/g, "'").slice(0, 120);
    return `type=${error.name} status=${error.status ?? 'unknown'} code=${error.code ?? 'unknown'}${description ? ` desc="${description}"` : ''}`;
  }

  private normalizePayosLink(link: PaymentLink | CreatePaymentLinkResponse): {
    paymentLinkId: string;
    checkoutUrl: string;
    qrCode?: string;
    bankBin?: string;
    accountNumber?: string;
    accountName?: string;
  } {
    const value = link as PaymentLink & Partial<CreatePaymentLinkResponse>;
    const paymentLinkId = value.paymentLinkId ?? value.id;
    const checkoutUrl = value.checkoutUrl ?? (paymentLinkId ? `https://pay.payos.vn/web/${encodeURIComponent(paymentLinkId)}` : undefined);
    if (!paymentLinkId || !checkoutUrl) throw new ServiceUnavailableException('PAYOS_LINK_RESPONSE_INVALID');
    let url: URL;
    try { url = new URL(checkoutUrl); } catch { throw new ServiceUnavailableException('PAYOS_LINK_RESPONSE_INVALID'); }
    if (url.protocol !== 'https:') throw new ServiceUnavailableException('PAYOS_LINK_RESPONSE_INVALID');
    const qrCode = typeof value.qrCode === 'string' && value.qrCode.length <= 4096 ? value.qrCode.trim() : undefined;
    return {
      paymentLinkId,
      checkoutUrl: url.toString(),
      ...(qrCode ? { qrCode } : {}),
      ...(typeof value.bin === 'string' ? { bankBin: value.bin } : {}),
      ...(typeof value.accountNumber === 'string' ? { accountNumber: value.accountNumber } : {}),
      ...(typeof value.accountName === 'string' ? { accountName: value.accountName } : {}),
    };
  }

  private buildCheckoutReturnUrl(orderId: string, result: 'return' | 'cancel'): string {
    const returnKey = result === 'return' ? 'PAYOS_RETURN_URL' : 'PAYOS_CANCEL_URL';
    const configuredUrl = this.config.get<string>(returnKey)?.trim();
    const frontendOrigin = (this.config.get<string>('FRONTEND_ORIGINS') ?? 'http://localhost:5173').split(',')[0].trim();
    let url: URL;
    try { url = configuredUrl ? new URL(configuredUrl) : new URL('/checkout', frontendOrigin); }
    catch { throw new ServiceUnavailableException('PAYOS_RETURN_URL_INVALID'); }
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') throw new ServiceUnavailableException('PAYOS_RETURN_URL_INVALID');
    url.searchParams.set('orderId', orderId);
    url.searchParams.set('payment', result);
    return url.toString();
  }

  private isDuplicateKey(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: unknown }).code === 11000;
  }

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

  async createPayment(orderId: Types.ObjectId, expectedAmount: number, transferMemo: string, orderCode: number, session: ClientSession): Promise<Payment> {
    const [payment] = await this.payments.create([{
      orderId,
      method: 'payos',
      status: 'unpaid',
      expectedAmount,
      transferMemo,
      payosOrderCode: orderCode,
      history: [{ status: 'unpaid', note: 'Order created; awaiting payment through PayOS.' }],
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
    if (payment.method === 'payos' || payment.method === 'payos_qr') {
      throw new ConflictException('PAYMENT_PROVIDER_WEBHOOK_REQUIRED');
    }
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
          note: 'Buyer reported a bank transfer; manual check required.',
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
        if (payment.method === 'payos' || payment.method === 'payos_qr') {
          const order = await this.orders.findById(payment.orderId).session(session);
          if (!order) throw new NotFoundException('NOT_FOUND');
          if (payment.expiredAt || order.fulfillmentStatus !== 'pending' || (order.expiresAt && order.expiresAt <= new Date())) {
            throw new ConflictException('PAYOS_ORDER_EXPIRED_REQUIRES_MANUAL_REFUND');
          }
        }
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
        await this.notifications.enqueueOrderPaidEmail(payment.orderId, session);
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
