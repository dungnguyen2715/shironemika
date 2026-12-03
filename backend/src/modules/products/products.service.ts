import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { AuditLog, Product } from '../../database/schemas';
import { toMeta } from '../../common/pagination';
import { CreateProductDto, InventoryAdjustmentDto, ProductQuery, UpdateProductDto } from './products.dto';

type ProductRecord = Product & { _id: Types.ObjectId; createdAt?: Date; updatedAt?: Date };
function toProductDto(product: ProductRecord) {
  const candidate = product as ProductRecord & { __v?: number; toObject?: () => ProductRecord & { __v?: number } };
  const plain = candidate.toObject?.() ?? candidate;
  const { _id, __v: _version, createdBy: _creator, updatedBy: _editor, ...fields } = plain;
  const effectivePrice = fields.discountPrice ?? fields.price;
  return { id: _id.toString(), ...fields, effectivePrice };
}
function escapeRegex(value: string): string { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private readonly products: Model<Product>,
    @InjectModel(AuditLog.name) private readonly audits: Model<AuditLog>,
    @InjectConnection() private readonly connection: Connection,
  ) {}

  async listPublic(query: ProductQuery) {
    const filter: Record<string, unknown> = { status: 'active' };
    if (query.category) filter.category = query.category;
    if (query.inStock) filter.stock = query.inStock === 'true' ? { $gt: 0 } : 0;
    if (query.q) {
      const needle = new RegExp(escapeRegex(query.q), 'i');
      filter.$or = [{ 'name.vi': needle }, { 'name.en': needle }, { 'description.vi': needle }, { 'description.en': needle }];
    }
    const direction: 1 | -1 = query.order === 'asc' ? 1 : -1;
    const sort: Record<string, 1 | -1> = { [query.sort]: direction, _id: direction };
    const [rows, total] = await Promise.all([
      this.products.find(filter).sort(sort).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.products.countDocuments(filter),
    ]);
    return { data: rows.map((row) => toProductDto(row as unknown as ProductRecord)), meta: toMeta(query.page, query.limit, total) };
  }

  async getPublic(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const product = await this.products.findOne({ _id: id, status: 'active' }).lean();
    if (!product) throw new NotFoundException('NOT_FOUND');
    return { data: toProductDto(product as unknown as ProductRecord) };
  }

  async listAdmin(query: ProductQuery) {
    const filter: Record<string, unknown> = { status: { $ne: 'archived' } };
    if (query.category) filter.category = query.category;
    if (query.q) filter.$or = [{ 'name.vi': new RegExp(escapeRegex(query.q), 'i') }, { 'name.en': new RegExp(escapeRegex(query.q), 'i') }];
    const direction = query.order === 'asc' ? 1 : -1;
    const [rows, total] = await Promise.all([
      this.products.find(filter).sort({ createdAt: direction, _id: direction }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.products.countDocuments(filter),
    ]);
    return { data: rows.map((row) => toProductDto(row as unknown as ProductRecord)), meta: toMeta(query.page, query.limit, total) };
  }

  async create(input: CreateProductDto, actorId: string) {
    if (input.discountPrice !== undefined && input.discountPrice >= input.price) throw new BadRequestException('DISCOUNT_MUST_BE_LOWER_THAN_PRICE');
    const product = await this.products.create({ ...input, stock: input.stock ?? 0, status: input.status ?? 'active', createdBy: actorId, updatedBy: actorId });
    return { data: toProductDto(product as unknown as ProductRecord) };
  }

  async update(id: string, input: UpdateProductDto, actorId: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const current = await this.products.findById(id);
    if (!current || current.status === 'archived') throw new NotFoundException('NOT_FOUND');
    const nextPrice = input.price ?? current.price;
    const nextDiscount = input.discountPrice === undefined ? current.discountPrice : input.discountPrice;
    if (nextDiscount !== undefined && nextDiscount >= nextPrice) throw new BadRequestException('DISCOUNT_MUST_BE_LOWER_THAN_PRICE');
    const updated = await this.products.findByIdAndUpdate(id, { $set: { ...input, updatedBy: actorId } }, { returnDocument: 'after', runValidators: true });
    if (!updated) throw new NotFoundException('NOT_FOUND');
    return { data: toProductDto(updated as unknown as ProductRecord) };
  }

  async archive(id: string, actorId: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const updated = await this.products.findByIdAndUpdate(id, { $set: { status: 'archived', updatedBy: actorId } }, { returnDocument: 'after' });
    if (!updated) throw new NotFoundException('NOT_FOUND');
    return { data: { id: updated._id.toString(), status: 'archived' } };
  }

  async adjustStock(id: string, input: InventoryAdjustmentDto, actorId: string, requestId?: string) {
    if (!Types.ObjectId.isValid(id) || input.delta === 0) throw new BadRequestException('INVALID_STOCK_ADJUSTMENT');
    const actorObjectId = new Types.ObjectId(actorId);
    const result: { product?: ProductRecord } = {};
    const session = await this.connection.startSession();
    try {
      await session.withTransaction(async () => {
        const update = { $inc: { stock: input.delta }, $set: { updatedBy: actorObjectId } };
        const options = { returnDocument: 'after' as const, session };
        const product = (input.delta < 0
          ? await this.products.findOneAndUpdate({ _id: id, status: { $ne: 'archived' }, stock: { $gte: -input.delta } }, update, options)
          : await this.products.findOneAndUpdate({ _id: id, status: { $ne: 'archived' } }, update, options)) as unknown as ProductRecord | null;
        if (!product) throw new ConflictException(input.delta < 0 ? 'INSUFFICIENT_STOCK' : 'NOT_FOUND');
        result.product = product;
        await this.audits.create([{
          actorId: actorObjectId,
          action: 'inventory.adjust',
          targetType: 'product',
          targetId: new Types.ObjectId(id),
          reason: input.reason,
          after: { stock: product.stock, delta: input.delta },
          requestId,
        }], { session });
      });
    } finally {
      await session.endSession();
    }
    if (!result.product) throw new NotFoundException('NOT_FOUND');
    return { data: toProductDto(result.product) };
  }

  async overview() {
    const [totalProducts, lowStockProducts] = await Promise.all([
      this.products.countDocuments({ status: 'active' }),
      this.products.countDocuments({ status: 'active', stock: { $lte: 5 } }),
    ]);
    return { totalProducts, lowStockProducts };
  }
}
