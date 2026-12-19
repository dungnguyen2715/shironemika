import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import nodemailer from 'nodemailer';
import { ClientSession, Model, Types } from 'mongoose';
import { NotificationLog, Order, Payment } from '../../database/schemas';

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);
const money = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + ' ₫';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectModel(NotificationLog.name) private readonly logs: Model<NotificationLog>,
    @InjectModel(Order.name) private readonly orders: Model<Order>,
    @InjectModel(Payment.name) private readonly payments: Model<Payment>,
    private readonly config: ConfigService,
  ) {}

  async enqueueOrderPaidEmail(orderId: Types.ObjectId, session: ClientSession): Promise<void> {
    const to = this.config.get<string>('MIKA_NOTIFICATION_EMAIL')?.trim().toLowerCase();
    await this.logs.create([{
      eventKey: `order:${orderId.toString()}:paid`,
      orderId,
      type: 'order_paid',
      ...(to ? { to } : {}),
      status: 'pending',
      attempts: 0,
      nextAttemptAt: new Date(),
    }], { session });
  }

  async list(page: number, limit: number) {
    const filter = {
      type: 'order_paid' as const,
      status: { $in: ['pending', 'failed'] as string[] },
    };
    const [rows, total] = await Promise.all([
      this.logs.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      this.logs.countDocuments(filter),
    ]);
    return {
      data: rows.map((row) => ({
        id: row._id.toString(), orderId: row.orderId.toString(), type: row.type,
        to: row.to ?? null, status: row.status, attempts: row.attempts,
        nextAttemptAt: row.nextAttemptAt, lastErrorCode: row.lastErrorCode,
        createdAt: row.createdAt,
      })),
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  async retry(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const row = await this.logs.findOneAndUpdate(
      { _id: id, type: 'order_paid', status: { $in: ['failed', 'pending'] } },
      { $set: { status: 'pending', nextAttemptAt: new Date(), lastErrorCode: undefined } },
      { returnDocument: 'after' },
    );
    if (!row) throw new NotFoundException('NOT_FOUND');
    void this.flushPending();
    return { data: { id: row._id.toString(), status: row.status } };
  }

  async flushPending(): Promise<void> {
    const host = this.config.get<string>('SMTP_HOST');
    const from = this.config.get<string>('SMTP_FROM');
    if (!host || !from) return;
    const port = Number(this.config.get('SMTP_PORT', 587));
    const secure = this.config.get<string>('SMTP_SECURE') === 'true';
    const authUser = this.config.get<string>('SMTP_USER');
    const authPassword = this.config.get<string>('SMTP_PASSWORD');
    const transport = nodemailer.createTransport({
      host, port, secure,
      ...(authUser && authPassword ? { auth: { user: authUser, pass: authPassword } } : {}),
    });

    for (let attempt = 0; attempt < 5; attempt++) {
      const now = new Date();
      const staleSendingBefore = new Date(now.getTime() - 5 * 60_000);
      const row = await this.logs.findOneAndUpdate(
        {
          type: 'order_paid',
          $or: [
            { status: { $in: ['pending', 'failed'] }, nextAttemptAt: { $lte: now } },
            { status: 'sending', updatedAt: { $lte: staleSendingBefore } },
          ],
        },
        { $set: { status: 'sending' }, $inc: { attempts: 1 } },
        { sort: { nextAttemptAt: 1, createdAt: 1 }, returnDocument: 'after' },
      );
      if (!row) break;
      try {
        if (!row.to) throw new Error('NOTIFICATION_RECIPIENT_NOT_CONFIGURED');
        const order = await this.orders.findById(row.orderId).lean();
        const payment = await this.payments.findOne({ orderId: row.orderId }).lean();
        if (!order || !payment) throw new Error('ORDER_NOTIFICATION_SOURCE_MISSING');
        if (payment.status !== 'paid') throw new Error('PAYMENT_NOT_CONFIRMED');
        const subject = `Shirone Mika — Đơn ${order.orderNumber} đã thanh toán`;
        const lines = order.items.map((item) => `${item.name.vi} × ${item.quantity} — ${money(item.lineTotal)}`).join('\n');
        const text = [
          `Đơn hàng ${order.orderNumber} đã được thanh toán thành công.`,
          'Vui lòng đóng gói và sắp xếp giao hàng.',
          `Thời gian xác nhận: ${payment.verifiedAt?.toISOString() ?? 'unknown'}`,
          `Số tiền đã nhận: ${money(payment.amountPaid ?? payment.expectedAmount)}`,
          `Mã giao dịch: ${payment.transactionReference ?? 'Không có'}`,
          `Nội dung chuyển khoản: ${payment.transferMemo}`,
          `Khách hàng: ${order.customer.name}`,
          `Điện thoại: ${order.customer.phone}`,
          `Email: ${order.customer.email}`,
          `Địa chỉ giao hàng: ${order.shippingAddress.addressDetail}, ${order.shippingAddress.ward}, ${order.shippingAddress.province}`,
          `Sản phẩm:\n${lines}`,
          `Tạm tính sản phẩm (chưa gồm phí giao hàng): ${money(order.subtotal)}`,
        ].join('\n');
        const html = `<h1>Đơn hàng ${escapeHtml(order.orderNumber)} đã thanh toán thành công</h1><p>Vui lòng đóng gói và sắp xếp giao hàng.</p><p><strong>Số tiền đã nhận:</strong> ${escapeHtml(money(payment.amountPaid ?? payment.expectedAmount))}<br><strong>Mã giao dịch:</strong> ${escapeHtml(payment.transactionReference ?? 'Không có')}<br><strong>Nội dung chuyển khoản:</strong> ${escapeHtml(payment.transferMemo)}<br><strong>Thời gian xác nhận:</strong> ${escapeHtml(payment.verifiedAt?.toISOString() ?? 'unknown')}</p><p><strong>${escapeHtml(order.customer.name)}</strong><br>${escapeHtml(order.customer.phone)}<br>${escapeHtml(order.customer.email)}</p><p>${escapeHtml(order.shippingAddress.addressDetail)}, ${escapeHtml(order.shippingAddress.ward)}, ${escapeHtml(order.shippingAddress.province)}</p><ul>${order.items.map((item) => `<li>${escapeHtml(item.name.vi)} × ${item.quantity} — ${escapeHtml(money(item.lineTotal))}</li>`).join('')}</ul><p>Tạm tính sản phẩm (chưa gồm phí giao hàng): ${escapeHtml(money(order.subtotal))}</p>`;
        const messageId = `<${row.eventKey.replace(/[^a-zA-Z0-9_.-]/g, '')}@shironemika.local>`;
        await transport.sendMail({ from, to: row.to, subject, text, html, messageId });
        await this.logs.updateOne({ _id: row._id, status: 'sending' }, { $set: { status: 'sent', sentAt: new Date() }, $unset: { lastErrorCode: 1 } });
      } catch (error) {
        const code = error instanceof Error ? error.message.slice(0, 120) : 'EMAIL_SEND_FAILED';
        const delay = Math.min(86_400_000, 30_000 * 2 ** Math.min(row.attempts, 10));
        await this.logs.updateOne(
          { _id: row._id, status: 'sending' },
          { $set: { status: 'failed', lastErrorCode: code, nextAttemptAt: new Date(Date.now() + delay) } },
        );
        this.logger.warn(`Order notification ${row._id.toString()} failed (${code})`);
      }
    }
    await transport.close();
  }
}
