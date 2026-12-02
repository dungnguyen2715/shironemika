import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AchievementItem, EventItem, NewsItem } from '../../types';
import { pickText } from '../../utils/format';
import { ModalDialog } from '../ModalDialog';

type ContentSubTab = 'homepage' | 'about' | 'news' | 'achievements' | 'events';

export const AdminContentManager: React.FC = () => {
  const {
    siteContent,
    updateSiteContent,
    news,
    saveNewsItem,
    deleteNewsItem,
    achievements,
    saveAchievement,
    deleteAchievement,
    events,
    saveEvent,
    deleteEvent,
    lang,
    t,
  } = useApp();

  const [subTab, setSubTab] = useState<ContentSubTab>('homepage');
  const [savedToast, setSavedToast] = useState(false);

  // Draft for Homepage & About
  const [draftContent, setDraftContent] = useState(siteContent);

  // Modal states
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editingAch, setEditingAch] = useState<AchievementItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  const handleSaveSiteContent = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent(draftContent);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  const subTabs: Array<{ id: ContentSubTab; label: string }> = [
    { id: 'homepage', label: lang === 'vi' ? 'Trang chủ' : 'Homepage' },
    { id: 'about', label: lang === 'vi' ? 'Hồ sơ About' : 'About Profile' },
    { id: 'news', label: lang === 'vi' ? 'Tin tức (News)' : 'News' },
    { id: 'achievements', label: lang === 'vi' ? 'Thành tựu' : 'Achievements' },
    { id: 'events', label: lang === 'vi' ? 'Sự kiện' : 'Events & Festivals' },
  ];

  return (
    <div className="space-y-6">
      <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('admin.streamNotice')}
      </div>

      {/* Sub-tab bar */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-hairline)] pb-4">
        {subTabs.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setSubTab(st.id)}
            className={`border px-3.5 py-2 text-xs font-semibold tracking-[0.12em] uppercase transition ${
              subTab === st.id
                ? 'border-[var(--border-strong)] bg-[var(--bg-contrast)] text-[var(--accent)]'
                : 'border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]'
            }`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {/* HOMEPAGE CMS */}
      {subTab === 'homepage' && (
        <form
          onSubmit={handleSaveSiteContent}
          className="space-y-5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Hero Eyebrow (VI)
              </label>
              <input
                type="text"
                value={draftContent.heroEyebrow.vi}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    heroEyebrow: { ...draftContent.heroEyebrow, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Hero Eyebrow (EN)
              </label>
              <input
                type="text"
                value={draftContent.heroEyebrow.en}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    heroEyebrow: { ...draftContent.heroEyebrow, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Status Badge (VI)
              </label>
              <input
                type="text"
                value={draftContent.heroStatusBadge.vi}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    heroStatusBadge: { ...draftContent.heroStatusBadge, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Status Badge (EN)
              </label>
              <input
                type="text"
                value={draftContent.heroStatusBadge.en}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    heroStatusBadge: { ...draftContent.heroStatusBadge, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Hero Introduction (VI)
              </label>
              <textarea
                rows={3}
                value={draftContent.heroTagline.vi}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    heroTagline: { ...draftContent.heroTagline, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Hero Introduction (EN)
              </label>
              <textarea
                rows={3}
                value={draftContent.heroTagline.en}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    heroTagline: { ...draftContent.heroTagline, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)]"
            >
              {t('common.save')}
            </button>
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
            )}
          </div>
        </form>
      )}

      {/* ABOUT PROFILE CMS */}
      {subTab === 'about' && (
        <form
          onSubmit={handleSaveSiteContent}
          className="space-y-5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                About Intro (VI)
              </label>
              <textarea
                rows={3}
                value={draftContent.aboutIntro.vi}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    aboutIntro: { ...draftContent.aboutIntro, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                About Intro (EN)
              </label>
              <textarea
                rows={3}
                value={draftContent.aboutIntro.en}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    aboutIntro: { ...draftContent.aboutIntro, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Character Lore (VI)
              </label>
              <textarea
                rows={4}
                value={draftContent.aboutLore.vi}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    aboutLore: { ...draftContent.aboutLore, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Character Lore (EN)
              </label>
              <textarea
                rows={4}
                value={draftContent.aboutLore.en}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    aboutLore: { ...draftContent.aboutLore, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Goals (VI)
              </label>
              <textarea
                rows={3}
                value={draftContent.aboutGoals.vi}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    aboutGoals: { ...draftContent.aboutGoals, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase tracking-[0.12em]">
                Goals (EN)
              </label>
              <textarea
                rows={3}
                value={draftContent.aboutGoals.en}
                onChange={(e) =>
                  setDraftContent({
                    ...draftContent,
                    aboutGoals: { ...draftContent.aboutGoals, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-[0.12em]">Contact Email</label>
            <input
              type="email"
              value={draftContent.contactEmail}
              onChange={(e) =>
                setDraftContent({ ...draftContent, contactEmail: e.target.value })
              }
              className="w-full max-w-md border border-[var(--border-hairline)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[var(--text-contrast)]"
            >
              {t('common.save')}
            </button>
            {savedToast && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold">
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
            )}
          </div>
        </form>
      )}

      {/* NEWS CRUD */}
      {subTab === 'news' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingNews({
                  id: `news-${Date.now()}`,
                  date: '2026-12-02',
                  tag: { vi: 'Thông báo', en: 'Notice' },
                  title: { vi: '', en: '' },
                  summary: { vi: '', en: '' },
                })
              }
              className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('common.add')}</span>
            </button>
          </div>

          <div className="space-y-3">
            {news.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
              >
                <div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {item.date} · {pickText(item.tag, lang)}
                  </span>
                  <h3 className="font-display text-xl font-semibold">
                    {pickText(item.title, lang)}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNews(item)}
                    className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 text-xs hover:bg-[var(--accent-surface)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t('common.edit')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNewsItem(item.id)}
                    className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 text-xs hover:bg-[var(--accent-surface)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t('common.delete')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS CRUD */}
      {subTab === 'achievements' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingAch({
                  id: `ach-${Date.now()}`,
                  date: '2026-12-02',
                  title: { vi: '', en: '' },
                  description: { vi: '', en: '' },
                  imageLabel: 'MILESTONE',
                })
              }
              className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('common.add')}</span>
            </button>
          </div>

          <div className="space-y-3">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
              >
                <div>
                  <span className="text-xs text-[var(--text-muted)]">{ach.date}</span>
                  <h3 className="font-display text-xl font-semibold">
                    {pickText(ach.title, lang)}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingAch(ach)}
                    className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 text-xs hover:bg-[var(--accent-surface)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t('common.edit')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAchievement(ach.id)}
                    className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 text-xs hover:bg-[var(--accent-surface)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t('common.delete')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EVENTS CRUD */}
      {subTab === 'events' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingEvent({
                  id: `evt-${Date.now()}`,
                  name: { vi: '', en: '' },
                  date: '2026-12-20',
                  location: { vi: 'Trực tuyến', en: 'Online' },
                  category: 'online',
                  status: 'upcoming',
                  description: { vi: '', en: '' },
                  imageLabel: 'EVENT',
                })
              }
              className="inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--text-contrast)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('common.add')}</span>
            </button>
          </div>

          <div className="space-y-3">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4"
              >
                <div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {evt.date} · {pickText(evt.location, lang)}
                  </span>
                  <h3 className="font-display text-xl font-semibold">
                    {pickText(evt.name, lang)}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingEvent(evt)}
                    className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 text-xs hover:bg-[var(--accent-surface)]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t('common.edit')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEvent(evt.id)}
                    className="inline-flex items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 text-xs hover:bg-[var(--accent-surface)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t('common.delete')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEWS MODAL */}
      <ModalDialog
        open={editingNews !== null}
        onClose={() => setEditingNews(null)}
        title={t('common.edit')}
      >
        {editingNews && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveNewsItem(editingNews);
              setEditingNews(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase">Date</label>
                <input
                  type="date"
                  required
                  value={editingNews.date}
                  onChange={(e) => setEditingNews({ ...editingNews, date: e.target.value })}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Tag (VI / EN)</label>
                <input
                  type="text"
                  required
                  value={editingNews.tag.vi}
                  onChange={(e) =>
                    setEditingNews({
                      ...editingNews,
                      tag: { vi: e.target.value, en: e.target.value },
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Title (VI)</label>
              <input
                type="text"
                required
                value={editingNews.title.vi}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    title: { ...editingNews.title, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Title (EN)</label>
              <input
                type="text"
                required
                value={editingNews.title.en}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    title: { ...editingNews.title, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Summary (VI)</label>
              <textarea
                rows={2}
                required
                value={editingNews.summary.vi}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    summary: { ...editingNews.summary, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Summary (EN)</label>
              <textarea
                rows={2}
                required
                value={editingNews.summary.en}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    summary: { ...editingNews.summary, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingNews(null)}
                className="border border-[var(--border-hairline)] px-4 py-2 text-xs uppercase"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2 text-xs font-semibold uppercase text-[var(--text-contrast)]"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* ACHIEVEMENT MODAL */}
      <ModalDialog
        open={editingAch !== null}
        onClose={() => setEditingAch(null)}
        title={t('common.edit')}
      >
        {editingAch && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveAchievement(editingAch);
              setEditingAch(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase">Date</label>
                <input
                  type="date"
                  required
                  value={editingAch.date}
                  onChange={(e) => setEditingAch({ ...editingAch, date: e.target.value })}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Badge Label</label>
                <input
                  type="text"
                  value={editingAch.imageLabel ?? ''}
                  onChange={(e) => setEditingAch({ ...editingAch, imageLabel: e.target.value })}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Title (VI)</label>
              <input
                type="text"
                required
                value={editingAch.title.vi}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    title: { ...editingAch.title, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Title (EN)</label>
              <input
                type="text"
                required
                value={editingAch.title.en}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    title: { ...editingAch.title, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Description (VI)</label>
              <textarea
                rows={2}
                required
                value={editingAch.description.vi}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    description: { ...editingAch.description, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase">Description (EN)</label>
              <textarea
                rows={2}
                required
                value={editingAch.description.en}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    description: { ...editingAch.description, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAch(null)}
                className="border border-[var(--border-hairline)] px-4 py-2 text-xs uppercase"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2 text-xs font-semibold uppercase text-[var(--text-contrast)]"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      {/* EVENT MODAL */}
      <ModalDialog
        open={editingEvent !== null}
        onClose={() => setEditingEvent(null)}
        title={t('common.edit')}
      >
        {editingEvent && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveEvent(editingEvent);
              setEditingEvent(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs uppercase">Date</label>
                <input
                  type="date"
                  required
                  value={editingEvent.date}
                  onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Category</label>
                <select
                  value={editingEvent.category}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      category: e.target.value as EventItem['category'],
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                >
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="festival">Festival</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Status</label>
                <select
                  value={editingEvent.status}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      status: e.target.value as EventItem['status'],
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase">Event Name (VI)</label>
                <input
                  type="text"
                  required
                  value={editingEvent.name.vi}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      name: { ...editingEvent.name, vi: e.target.value },
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Event Name (EN)</label>
                <input
                  type="text"
                  required
                  value={editingEvent.name.en}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      name: { ...editingEvent.name, en: e.target.value },
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs uppercase">Location (VI)</label>
                <input
                  type="text"
                  required
                  value={editingEvent.location.vi}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      location: { ...editingEvent.location, vi: e.target.value },
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs uppercase">Location (EN)</label>
                <input
                  type="text"
                  required
                  value={editingEvent.location.en}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      location: { ...editingEvent.location, en: e.target.value },
                    })
                  }
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase">Description (VI)</label>
              <textarea
                rows={2}
                required
                value={editingEvent.description.vi}
                onChange={(e) =>
                  setEditingEvent({
                    ...editingEvent,
                    description: { ...editingEvent.description, vi: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs uppercase">Description (EN)</label>
              <textarea
                rows={2}
                required
                value={editingEvent.description.en}
                onChange={(e) =>
                  setEditingEvent({
                    ...editingEvent,
                    description: { ...editingEvent.description, en: e.target.value },
                  })
                }
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="border border-[var(--border-hairline)] px-4 py-2 text-xs uppercase"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-5 py-2 text-xs font-semibold uppercase text-[var(--text-contrast)]"
              >
                {t('common.save')}
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
