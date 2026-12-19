import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

@Schema({ _id: false })
export class LocalizedText {
  @Prop({ required: true, trim: true, maxlength: 5000 }) vi!: string;
  @Prop({ required: true, trim: true, maxlength: 5000 }) en!: string;
}
export const LocalizedTextSchema = SchemaFactory.createForClass(LocalizedText);

@Schema({ _id: false })
export class CharacterMeta {
  @Prop({ required: true }) debutDate!: string;
  @Prop({ required: true }) birthday!: string;
  @Prop({ required: true }) height!: string;
  @Prop({ required: true }) oshiMark!: string;
  @Prop({ type: LocalizedTextSchema, required: true }) fanName!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) languages!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) affiliation!: LocalizedText;
}
export const CharacterMetaSchema = SchemaFactory.createForClass(CharacterMeta);

@Schema({ _id: false })
export class SocialLinks {
  @Prop({ required: true }) youtube!: string;
  @Prop({ required: true }) x!: string;
  @Prop({ required: true }) facebook!: string;
  @Prop({ required: true }) tiktok!: string;
}
export const SocialLinksSchema = SchemaFactory.createForClass(SocialLinks);

@Schema({ timestamps: true, collection: 'users' })
export class User {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true, trim: true, maxlength: 120 }) name!: string;
  @Prop({ required: true, trim: true, lowercase: true, unique: true, index: true }) email!: string;
  @Prop({ trim: true, maxlength: 32 }) phone?: string;
  @Prop({ enum: ['customer', 'admin'], default: 'customer', required: true }) role!: 'customer' | 'admin';
  @Prop({ unique: true, sparse: true, index: true }) googleSubject?: string;
  @Prop({ select: false }) passwordHash?: string;
  @Prop({ enum: ['active', 'disabled'], default: 'active', required: true }) status!: 'active' | 'disabled';
}
export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.set('toJSON', { transform: (_doc, ret) => { Reflect.deleteProperty(ret, 'passwordHash'); Reflect.deleteProperty(ret, '__v'); return ret; } });

@Schema({ timestamps: true, collection: 'guest_customers' })
export class GuestCustomer {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true, trim: true, lowercase: true, unique: true, index: true }) email!: string;
  @Prop({ required: true, trim: true, maxlength: 120 }) name!: string;
  @Prop({ required: true, trim: true, maxlength: 32 }) phone!: string;
  @Prop({ required: true, default: () => new Date() }) lastOrderAt!: Date;
}
export const GuestCustomerSchema = SchemaFactory.createForClass(GuestCustomer);

@Schema({ timestamps: true, collection: 'sessions' })
export class Session {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true, index: true }) userId!: Types.ObjectId;
  @Prop({ required: true, unique: true, select: false }) refreshTokenHash!: string;
  @Prop({ required: true }) expiresAt!: Date;
  @Prop({ type: Date, default: null }) revokedAt?: Date | null;
  @Prop({ required: true, default: () => new Date() }) lastUsedAt!: Date;
}
export const SessionSchema = SchemaFactory.createForClass(Session);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
SessionSchema.index({ userId: 1, revokedAt: 1 });

@Schema({ timestamps: true, collection: 'site_contents' })
export class SiteContent {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true, unique: true, default: 'default', immutable: true }) key!: string;
  @Prop({ type: LocalizedTextSchema, required: true }) heroEyebrow!: LocalizedText;
  @Prop({ required: true }) heroTitle!: string;
  @Prop({ required: true }) heroJapaneseName!: string;
  @Prop({ type: LocalizedTextSchema, required: true }) heroTagline!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) heroStatusBadge!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) aboutIntro!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) aboutLoreTitle!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) aboutLore!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) aboutGoalsTitle!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) aboutGoals!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) aboutDirection!: LocalizedText;
  @Prop({ type: CharacterMetaSchema, required: true }) characterMeta!: CharacterMeta;
  @Prop({ required: true, lowercase: true, trim: true }) contactEmail!: string;
  @Prop({ type: LocalizedTextSchema, required: true }) contactNote!: LocalizedText;
  @Prop({ type: SocialLinksSchema, required: true }) socials!: SocialLinks;
}
export const SiteContentSchema = SchemaFactory.createForClass(SiteContent);

@Schema({ timestamps: true, collection: 'news' })
export class News {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true }) date!: Date;
  @Prop({ type: LocalizedTextSchema, required: true }) tag!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) title!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) summary!: LocalizedText;
  @Prop({ enum: ['draft', 'published', 'archived'], default: 'published', index: true }) publishState!: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) createdBy!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) updatedBy!: Types.ObjectId;
}
export const NewsSchema = SchemaFactory.createForClass(News);
NewsSchema.index({ publishState: 1, date: -1, _id: -1 });

@Schema({ timestamps: true, collection: 'achievements' })
export class Achievement {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true }) date!: Date;
  @Prop({ type: LocalizedTextSchema, required: true }) title!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) description!: LocalizedText;
  @Prop({ maxlength: 100 }) imageLabel?: string;
  @Prop({ maxlength: 2048 }) imageUrl?: string;
  @Prop({ enum: ['draft', 'published', 'archived'], default: 'published', index: true }) publishState!: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) createdBy!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) updatedBy!: Types.ObjectId;
}
export const AchievementSchema = SchemaFactory.createForClass(Achievement);
AchievementSchema.index({ publishState: 1, date: -1, _id: -1 });

@Schema({ timestamps: true, collection: 'events' })
export class Event {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ type: LocalizedTextSchema, required: true }) name!: LocalizedText;
  @Prop({ required: true }) date!: Date;
  @Prop({ type: LocalizedTextSchema, required: true }) location!: LocalizedText;
  @Prop({ enum: ['online', 'offline', 'festival'], required: true }) category!: string;
  @Prop({ enum: ['upcoming', 'completed'], required: true }) eventStatus!: string;
  @Prop({ type: LocalizedTextSchema, required: true }) description!: LocalizedText;
  @Prop({ maxlength: 100 }) imageLabel?: string;
  @Prop({ maxlength: 2048 }) imageUrl?: string;
  @Prop({ enum: ['draft', 'published', 'archived'], default: 'published', index: true }) publishState!: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) createdBy!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) updatedBy!: Types.ObjectId;
}
export const EventSchema = SchemaFactory.createForClass(Event);
EventSchema.index({ publishState: 1, date: -1, _id: -1 });

@Schema({ timestamps: true, collection: 'products' })
export class Product {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ trim: true, uppercase: true, unique: true, sparse: true }) sku?: string;
  @Prop({ enum: ['albums', 'standee', 'prints', 'keychains'], required: true, index: true }) category!: string;
  @Prop({ type: LocalizedTextSchema, required: true }) name!: LocalizedText;
  @Prop({ type: LocalizedTextSchema, required: true }) description!: LocalizedText;
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) price!: number;
  @Prop({ min: 1, validate: Number.isSafeInteger }) discountPrice?: number;
  @Prop({ required: true, min: 0, validate: Number.isSafeInteger, default: 0 }) stock!: number;
  @Prop({ type: [String], required: true, validate: [(v: string[]) => v.length > 0, 'At least one image is required'] }) images!: string[];
  @Prop({ type: LocalizedTextSchema }) accentTag?: LocalizedText;
  @Prop({ maxlength: 200 }) dimensions?: string;
  @Prop({ enum: ['active', 'archived'], default: 'active', index: true }) status!: 'active' | 'archived';
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) createdBy!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true }) updatedBy!: Types.ObjectId;
}
export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ status: 1, category: 1, createdAt: -1, _id: -1 });
ProductSchema.pre('validate', function validateDiscount() {
  if (this.discountPrice !== undefined && this.discountPrice >= this.price) {
    this.invalidate('discountPrice', 'Discount price must be lower than base price');
  }
});

@Schema({ _id: false })
export class OrderLine {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Product.name, required: true }) productId!: Types.ObjectId;
  @Prop({ trim: true, uppercase: true }) sku?: string;
  @Prop({ type: LocalizedTextSchema, required: true }) name!: LocalizedText;
  @Prop({ required: true }) category!: string;
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) listUnitPrice!: number;
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) unitPrice!: number;
  @Prop({ required: true, min: 0, validate: Number.isSafeInteger }) discountAmount!: number;
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) quantity!: number;
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) lineTotal!: number;
}
export const OrderLineSchema = SchemaFactory.createForClass(OrderLine);

@Schema({ _id: false })
export class OrderCustomer {
  @Prop({ required: true }) name!: string;
  @Prop({ required: true, lowercase: true }) email!: string;
  @Prop({ required: true }) phone!: string;
}
export const OrderCustomerSchema = SchemaFactory.createForClass(OrderCustomer);

@Schema({ _id: false })
export class ShippingAddress {
  @Prop({ required: true }) province!: string;
  @Prop({ required: true }) ward!: string;
  @Prop({ required: true }) addressDetail!: string;
  @Prop({ enum: ['standard'], required: true }) deliveryMethod!: 'standard';
}
export const ShippingAddressSchema = SchemaFactory.createForClass(ShippingAddress);

@Schema({ _id: false })
export class OrderStatusEvent {
  @Prop({ type: String, enum: ['pending', 'confirmed', 'packing', 'shipped', 'completed', 'cancelled'] }) from?: 'pending' | 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';
  @Prop({ enum: ['pending', 'confirmed', 'packing', 'shipped', 'completed', 'cancelled'], required: true }) to!: 'pending' | 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name }) actorId?: Types.ObjectId;
  @Prop({ required: true, maxlength: 500 }) reason!: string;
  @Prop({ required: true, default: () => new Date() }) at!: Date;
}
export const OrderStatusEventSchema = SchemaFactory.createForClass(OrderStatusEvent);

@Schema({ timestamps: true, collection: 'orders' })
export class Order {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true, unique: true, index: true }) orderNumber!: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, index: true }) userId?: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: GuestCustomer.name, index: true }) guestCustomerId?: Types.ObjectId;
  @Prop({ select: false }) guestAccessHash?: string;
  @Prop({ required: true, unique: true, select: false }) idempotencyKey!: string;
  @Prop({ required: true, select: false }) requestHash!: string;
  @Prop({ type: OrderCustomerSchema, required: true }) customer!: OrderCustomer;
  @Prop({ type: ShippingAddressSchema, required: true }) shippingAddress!: ShippingAddress;
  @Prop({ type: [OrderLineSchema], required: true }) items!: OrderLine[];
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) subtotal!: number;
  @Prop({ enum: ['VND'], default: 'VND', required: true }) currency!: 'VND';
  @Prop({ enum: ['pending', 'confirmed', 'packing', 'shipped', 'completed', 'cancelled'], default: 'pending', required: true, index: true }) fulfillmentStatus!: 'pending' | 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';
  @Prop({ type: [OrderStatusEventSchema], default: [] }) statusHistory!: OrderStatusEvent[];
  @Prop() expiresAt?: Date;
  @Prop() cancelledAt?: Date;
}
export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ userId: 1, createdAt: -1, _id: -1 });
OrderSchema.index({ fulfillmentStatus: 1, createdAt: -1, _id: -1 });
OrderSchema.index({ fulfillmentStatus: 1, expiresAt: 1 });
OrderSchema.index({ 'customer.email': 1, createdAt: -1 });

@Schema({ _id: false })
export class BankInstructionSnapshot {
  @Prop({ required: true }) bankName!: string;
  @Prop({ required: true }) bankBin!: string;
  @Prop({ required: true }) accountNumber!: string;
  @Prop({ required: true }) accountName!: string;
  @Prop({ required: true }) qrUrl!: string;
}
export const BankInstructionSnapshotSchema = SchemaFactory.createForClass(BankInstructionSnapshot);

@Schema({ _id: false })
export class PaymentHistoryEvent {
  @Prop({ enum: ['unpaid', 'pending_verification', 'paid'], required: true }) status!: 'unpaid' | 'pending_verification' | 'paid';
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name }) actorId?: Types.ObjectId;
  @Prop({ min: 0 }) amount?: number;
  @Prop({ maxlength: 160 }) transactionReference?: string;
  @Prop({ maxlength: 500 }) note?: string;
  @Prop({ required: true, default: () => new Date() }) at!: Date;
}
export const PaymentHistoryEventSchema = SchemaFactory.createForClass(PaymentHistoryEvent);

@Schema({ timestamps: true, collection: 'payments' })
export class Payment {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Order.name, required: true, unique: true, index: true }) orderId!: Types.ObjectId;
  @Prop({ enum: ['bank_transfer_qr', 'payos', 'payos_qr'], default: 'bank_transfer_qr', required: true }) method!: 'bank_transfer_qr' | 'payos' | 'payos_qr';
  @Prop({ enum: ['unpaid', 'pending_verification', 'paid'], default: 'unpaid', required: true, index: true }) status!: 'unpaid' | 'pending_verification' | 'paid';
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) expectedAmount!: number;
  @Prop({ min: 0, validate: Number.isSafeInteger }) amountPaid?: number;
  @Prop({ required: true, unique: true }) transferMemo!: string;
  @Prop({ type: BankInstructionSnapshotSchema }) bankInstructionSnapshot?: BankInstructionSnapshot;
  @Prop({ min: 1, validate: Number.isSafeInteger }) payosOrderCode?: number;
  @Prop({ maxlength: 100 }) paymentLinkId?: string;
  @Prop({ maxlength: 2048 }) checkoutUrl?: string;
  @Prop({ maxlength: 4096 }) payosQrCode?: string;
  @Prop({ maxlength: 32 }) payosBankBin?: string;
  @Prop({ maxlength: 64 }) payosAccountNumber?: string;
  @Prop({ maxlength: 256 }) payosAccountName?: string;
  @Prop({ maxlength: 2048 }) payosReturnUrl?: string;
  @Prop({ maxlength: 2048 }) payosCancelUrl?: string;
  @Prop() payosLinkLockUntil?: Date;
  @Prop({ maxlength: 64 }) payosLinkOwner?: string;
  @Prop() buyerReportedAt?: Date;
  @Prop() expiredAt?: Date;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name }) verifiedBy?: Types.ObjectId;
  @Prop() verifiedAt?: Date;
  @Prop({ maxlength: 160 }) transactionReference?: string;
  @Prop({ maxlength: 500 }) verificationNote?: string;
  @Prop({ type: [PaymentHistoryEventSchema], default: [] }) history!: PaymentHistoryEvent[];
}
export const PaymentSchema = SchemaFactory.createForClass(Payment);
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index({ payosOrderCode: 1 }, { unique: true, sparse: true });

@Schema({ timestamps: false, collection: 'payment_sequences' })
export class PaymentSequence {
  @Prop({ type: String, required: true }) _id!: string;
  @Prop({ required: true, min: 1, validate: Number.isSafeInteger }) value!: number;
}
export const PaymentSequenceSchema = SchemaFactory.createForClass(PaymentSequence);

@Schema({ timestamps: true, collection: 'notification_logs' })
export class NotificationLog {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ required: true, unique: true }) eventKey!: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Order.name, required: true, index: true }) orderId!: Types.ObjectId;
  @Prop({ enum: ['order_created', 'order_paid'], required: true }) type!: 'order_created' | 'order_paid';
  @Prop({ lowercase: true }) to?: string;
  @Prop({ enum: ['pending', 'sending', 'sent', 'failed'], default: 'pending', index: true }) status!: string;
  @Prop({ default: 0, min: 0 }) attempts!: number;
  @Prop({ default: () => new Date() }) nextAttemptAt!: Date;
  @Prop({ maxlength: 120 }) lastErrorCode?: string;
  @Prop() sentAt?: Date;
}
export const NotificationLogSchema = SchemaFactory.createForClass(NotificationLog);
NotificationLogSchema.index({ status: 1, nextAttemptAt: 1 });

@Schema({ timestamps: true, collection: 'audit_logs' })
export class AuditLog {
  declare createdAt: Date;
  declare updatedAt: Date;
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: User.name, required: true, index: true }) actorId!: Types.ObjectId;
  @Prop({ required: true, maxlength: 100 }) action!: string;
  @Prop({ required: true, maxlength: 50 }) targetType!: string;
  @Prop({ type: MongooseSchema.Types.ObjectId, required: true, index: true }) targetId!: Types.ObjectId;
  @Prop({ required: true, maxlength: 500 }) reason!: string;
  @Prop({ type: MongooseSchema.Types.Mixed }) before?: Record<string, unknown>;
  @Prop({ type: MongooseSchema.Types.Mixed }) after?: Record<string, unknown>;
  @Prop({ maxlength: 100 }) requestId?: string;
}
export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
AuditLogSchema.index({ actorId: 1, createdAt: -1 });

export const DATABASE_MODELS = [
  { name: User.name, schema: UserSchema },
  { name: GuestCustomer.name, schema: GuestCustomerSchema },
  { name: Session.name, schema: SessionSchema },
  { name: SiteContent.name, schema: SiteContentSchema },
  { name: News.name, schema: NewsSchema },
  { name: Achievement.name, schema: AchievementSchema },
  { name: Event.name, schema: EventSchema },
  { name: Product.name, schema: ProductSchema },
  { name: Order.name, schema: OrderSchema },
  { name: Payment.name, schema: PaymentSchema },
  { name: PaymentSequence.name, schema: PaymentSequenceSchema },
  { name: NotificationLog.name, schema: NotificationLogSchema },
  { name: AuditLog.name, schema: AuditLogSchema },
];
