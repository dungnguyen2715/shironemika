import { apiRequest, getAllPages, type ApiEnvelope } from './client';
import type { AchievementItem, EventItem, NewsItem, SiteContent } from '../types';

type ApiEvent = Omit<EventItem, 'status'> & { eventStatus: EventItem['status'] };

function toDateItem<T extends { date: string; imageLabel?: string | null; imageUrl?: string | null }>(item: T) {
  return { ...item, date: item.date.slice(0, 10), imageLabel: item.imageLabel ?? undefined, imageUrl: item.imageUrl ?? undefined };
}

function toEvent(item: ApiEvent): EventItem {
  const { eventStatus, ...event } = item;
  return { ...event, status: eventStatus };
}

function toApiEvent(item: EventItem): Omit<ApiEvent, 'id'> {
  const { id: _id, status, ...event } = item;
  return { ...event, eventStatus: status };
}

export const contentApi = {
  getSite: () => apiRequest<ApiEnvelope<SiteContent>>('/content/site').then((r) => r.data),
  adminGetSite: () => apiRequest<ApiEnvelope<SiteContent>>('/admin/content/site', { authenticated: true }).then((r) => r.data),
  saveSite: (site: SiteContent) => apiRequest<ApiEnvelope<SiteContent>>('/admin/content/site', {
    method: 'PUT', body: site, authenticated: true,
  }).then((r) => r.data),
  listNews: async () => (await getAllPages<NewsItem>('/content/news')).map(toDateItem),
  listAchievements: async () => (await getAllPages<AchievementItem>('/content/achievements')).map(toDateItem),
  listEvents: async () => (await getAllPages<ApiEvent>('/content/events')).map((item) => toDateItem(toEvent(item))),
  adminListNews: async () => (await getAllPages<NewsItem>('/admin/content/news', {}, true)).map(toDateItem),
  adminListAchievements: async () => (await getAllPages<AchievementItem>('/admin/content/achievements', {}, true)).map(toDateItem),
  adminListEvents: async () => (await getAllPages<ApiEvent>('/admin/content/events', {}, true)).map((item) => toDateItem(toEvent(item))),
  saveNews: (item: NewsItem, exists: boolean) => {
    const { id: _id, ...body } = item;
    const path = exists ? `/admin/content/news/${encodeURIComponent(item.id)}` : '/admin/content/news';
    return apiRequest<ApiEnvelope<NewsItem>>(path, { method: exists ? 'PATCH' : 'POST', body, authenticated: true }).then((r) => toDateItem(r.data));
  },
  archiveNews: (id: string) => apiRequest<ApiEnvelope<NewsItem>>(`/admin/content/news/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true }),
  saveAchievement: (item: AchievementItem, exists: boolean) => {
    const { id: _id, ...body } = item;
    const path = exists ? `/admin/content/achievements/${encodeURIComponent(item.id)}` : '/admin/content/achievements';
    return apiRequest<ApiEnvelope<AchievementItem>>(path, { method: exists ? 'PATCH' : 'POST', body, authenticated: true }).then((r) => toDateItem(r.data));
  },
  archiveAchievement: (id: string) => apiRequest<ApiEnvelope<AchievementItem>>(`/admin/content/achievements/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true }),
  saveEvent: (item: EventItem, exists: boolean) => {
    const body = toApiEvent(item);
    const path = exists ? `/admin/content/events/${encodeURIComponent(item.id)}` : '/admin/content/events';
    return apiRequest<ApiEnvelope<ApiEvent>>(path, { method: exists ? 'PATCH' : 'POST', body, authenticated: true }).then((r) => toDateItem(toEvent(r.data)));
  },
  archiveEvent: (id: string) => apiRequest<ApiEnvelope<ApiEvent>>(`/admin/content/events/${encodeURIComponent(id)}`, { method: 'DELETE', authenticated: true }),
};
