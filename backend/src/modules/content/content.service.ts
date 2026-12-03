import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Achievement, Event, News, SiteContent } from '../../database/schemas';
import { PaginationQuery, toMeta } from '../../common/pagination';
import { CreateAchievementDto, CreateEventDto, CreateNewsDto, SiteContentDto, UpdateAchievementDto, UpdateEventDto, UpdateNewsDto } from './content.dto';

function safeRecord<T extends { _id: Types.ObjectId; __v?: number }>(record: T): Record<string, unknown> {
  const candidate = record as T & { toObject?: () => T & { __v?: number } };
  const value = (candidate.toObject?.() ?? record) as unknown as Record<string, unknown>;
  const { _id, __v: _version, ...fields } = value;
  return { id: (_id as Types.ObjectId).toString(), ...fields };
}

@Injectable()
export class ContentService {
  constructor(
    @InjectModel(SiteContent.name) private readonly site: Model<SiteContent>,
    @InjectModel(News.name) private readonly news: Model<News>,
    @InjectModel(Achievement.name) private readonly achievements: Model<Achievement>,
    @InjectModel(Event.name) private readonly events: Model<Event>,
  ) {}

  async getSite() {
    const record = await this.site.findOne({ key: 'default' }).lean();
    if (!record) throw new NotFoundException('CONTENT_NOT_SEEDED');
    const { _id, __v: _version, key: _key, ...data } = record;
    return data;
  }

  async saveSite(input: SiteContentDto) {
    const record = await this.site.findOneAndUpdate(
      { key: 'default' },
      { $set: input, $setOnInsert: { key: 'default' } },
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    if (!record) throw new NotFoundException('CONTENT_NOT_SEEDED');
    const { _id, __v: _version, key: _key, ...data } = record;
    return data;
  }

  async listNews(query: PaginationQuery) {
    const filter = { publishState: 'published' };
    const [rows, total] = await Promise.all([
      this.news.find(filter).sort({ date: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.news.countDocuments(filter),
    ]);
    return { data: rows.map((row) => safeRecord(row)), meta: toMeta(query.page, query.limit, total) };
  }

  async getNews(id: string) {
    return this.getPublicRecord(this.news, id);
  }

  async listAchievements(query: PaginationQuery) {
    const filter = { publishState: 'published' };
    const [rows, total] = await Promise.all([
      this.achievements.find(filter).sort({ date: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.achievements.countDocuments(filter),
    ]);
    return { data: rows.map((row) => safeRecord(row)), meta: toMeta(query.page, query.limit, total) };
  }

  async listEvents(query: PaginationQuery) {
    const filter = { publishState: 'published' };
    const [rows, total] = await Promise.all([
      this.events.find(filter).sort({ date: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      this.events.countDocuments(filter),
    ]);
    return { data: rows.map((row) => safeRecord(row)), meta: toMeta(query.page, query.limit, total) };
  }

  async getEvent(id: string) {
    return this.getPublicRecord(this.events, id);
  }

  async adminList(kind: 'news' | 'achievements' | 'events', query: PaginationQuery) {
    const model = this.model(kind);
    const [rows, total] = await Promise.all([
      model.find({ publishState: { $ne: 'archived' } }).sort({ date: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
      model.countDocuments({ publishState: { $ne: 'archived' } }),
    ]);
    return { data: rows.map((row) => safeRecord(row)), meta: toMeta(query.page, query.limit, total) };
  }

  async createNews(input: CreateNewsDto, actorId: string) {
    return safeRecord(await this.news.create({ ...input, date: new Date(input.date), publishState: input.publishState ?? 'published', createdBy: actorId, updatedBy: actorId }));
  }

  async updateNews(id: string, input: UpdateNewsDto, actorId: string) {
    const update = { ...input, ...(input.date ? { date: new Date(input.date) } : {}), updatedBy: actorId };
    return this.updateRecord(this.news, id, update);
  }

  async createAchievement(input: CreateAchievementDto, actorId: string) {
    return safeRecord(await this.achievements.create({ ...input, date: new Date(input.date), publishState: input.publishState ?? 'published', createdBy: actorId, updatedBy: actorId }));
  }

  async updateAchievement(id: string, input: UpdateAchievementDto, actorId: string) {
    const update = { ...input, ...(input.date ? { date: new Date(input.date) } : {}), updatedBy: actorId };
    return this.updateRecord(this.achievements, id, update);
  }

  async createEvent(input: CreateEventDto, actorId: string) {
    return safeRecord(await this.events.create({ ...input, date: new Date(input.date), publishState: input.publishState ?? 'published', createdBy: actorId, updatedBy: actorId }));
  }

  async updateEvent(id: string, input: UpdateEventDto, actorId: string) {
    const update = { ...input, ...(input.date ? { date: new Date(input.date) } : {}), updatedBy: actorId };
    return this.updateRecord(this.events, id, update);
  }

  async archive(kind: 'news' | 'achievements' | 'events', id: string) {
    const record = await this.model(kind).findByIdAndUpdate(id, { $set: { publishState: 'archived' } }, { returnDocument: 'after' });
    if (!record) throw new NotFoundException('NOT_FOUND');
    return safeRecord(record);
  }

  private model(kind: 'news' | 'achievements' | 'events'): Model<any> {
    if (kind === 'news') return this.news as Model<any>;
    if (kind === 'achievements') return this.achievements as Model<any>;
    return this.events as Model<any>;
  }

  private async getPublicRecord(model: Model<any>, id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const row = await model.findOne({ _id: id, publishState: 'published' }).lean();
    if (!row) throw new NotFoundException('NOT_FOUND');
    return { data: safeRecord(row) };
  }

  private async updateRecord(model: Model<any>, id: string, update: Record<string, unknown>) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('NOT_FOUND');
    const row = await model.findByIdAndUpdate(id, { $set: update }, { returnDocument: 'after', runValidators: true });
    if (!row || row.publishState === 'archived') throw new NotFoundException('NOT_FOUND');
    return safeRecord(row);
  }
}
