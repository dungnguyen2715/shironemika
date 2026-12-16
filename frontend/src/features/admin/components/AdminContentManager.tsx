import React, { useEffect, useState } from 'react';
import { Check, ImagePlus, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { ModalDialog } from '@/shared/components/ModalDialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Textarea } from '@/shared/components/ui/textarea';
import { useApp } from '@/shared/context/AppContext';
import { uploadImage } from '@/shared/api/media';
import { MOCK_MEDIA } from '@/shared/data/mockMedia';
import type { AchievementItem, EventItem, NewsItem } from '@/shared/types';
import { pickText } from '@/shared/utils/format';

type ContentSubTab = 'homepage' | 'about' | 'news' | 'achievements' | 'events';
const today = () => {
  const value = new Date();
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
};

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
    resourceStatus,
    lang,
    t,
  } = useApp();

  const [subTab, setSubTab] = useState<ContentSubTab>('homepage');
  const [savedToast, setSavedToast] = useState(false);
  const [operationError, setOperationError] = useState('');
  const [draftContent, setDraftContent] = useState(siteContent);

  useEffect(() => { setDraftContent(siteContent); }, [siteContent]);

  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [editingAch, setEditingAch] = useState<AchievementItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [uploadingEventImage, setUploadingEventImage] = useState(false);

  const handleEventImageUpload = async (file: File) => {
    setOperationError('');
    setUploadingEventImage(true);
    try {
      const { url } = await uploadImage(file, 'events');
      setEditingEvent((current) => current ? { ...current, imageUrl: url } : current);
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : 'Could not upload image.');
    } finally {
      setUploadingEventImage(false);
    }
  };

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setOperationError('');
    try {
      await updateSiteContent(draftContent);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2000);
    } catch (error) { setOperationError(error instanceof Error ? error.message : 'Could not save content.'); }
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
      {operationError && <p role="alert" className="border border-[var(--border-strong)] bg-[var(--accent-surface)] px-4 py-2 text-sm">{operationError}</p>}
      <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('admin.streamNotice')}
      </div>

      <Tabs value={subTab} onValueChange={(v) => setSubTab(v as ContentSubTab)}>
        <TabsList className="border-b border-[var(--border-hairline)] pb-4">
          {subTabs.map((st) => (
            <TabsTrigger key={st.id} value={st.id}>
              {st.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* HOMEPAGE CMS */}
        <TabsContent value="homepage">
          <Card className="p-6">
            <form onSubmit={handleSaveSiteContent} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">Hero Eyebrow (VI)</Label>
                  <Input
                    value={draftContent.heroEyebrow.vi}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        heroEyebrow: { ...draftContent.heroEyebrow, vi: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">Hero Eyebrow (EN)</Label>
                  <Input
                    value={draftContent.heroEyebrow.en}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        heroEyebrow: { ...draftContent.heroEyebrow, en: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">Status Badge (VI)</Label>
                  <Input
                    value={draftContent.heroStatusBadge.vi}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        heroStatusBadge: { ...draftContent.heroStatusBadge, vi: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">Status Badge (EN)</Label>
                  <Input
                    value={draftContent.heroStatusBadge.en}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        heroStatusBadge: { ...draftContent.heroStatusBadge, en: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">Hero Introduction (VI)</Label>
                  <Textarea
                    rows={3}
                    value={draftContent.heroTagline.vi}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        heroTagline: { ...draftContent.heroTagline, vi: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">Hero Introduction (EN)</Label>
                  <Textarea
                    rows={3}
                    value={draftContent.heroTagline.en}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        heroTagline: { ...draftContent.heroTagline, en: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button type="submit">{t('common.save')}</Button>
                {savedToast && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <Check className="h-3.5 w-3.5" /> Saved
                  </span>
                )}
              </div>
            </form>
          </Card>
        </TabsContent>

        {/* ABOUT PROFILE CMS */}
        <TabsContent value="about">
          <Card className="p-6">
            <form onSubmit={handleSaveSiteContent} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">About Intro (VI)</Label>
                  <Textarea
                    rows={3}
                    value={draftContent.aboutIntro.vi}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        aboutIntro: { ...draftContent.aboutIntro, vi: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">About Intro (EN)</Label>
                  <Textarea
                    rows={3}
                    value={draftContent.aboutIntro.en}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        aboutIntro: { ...draftContent.aboutIntro, en: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">Character Lore (VI)</Label>
                  <Textarea
                    rows={4}
                    value={draftContent.aboutLore.vi}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        aboutLore: { ...draftContent.aboutLore, vi: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">Character Lore (EN)</Label>
                  <Textarea
                    rows={4}
                    value={draftContent.aboutLore.en}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        aboutLore: { ...draftContent.aboutLore, en: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">Goals (VI)</Label>
                  <Textarea
                    rows={3}
                    value={draftContent.aboutGoals.vi}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        aboutGoals: { ...draftContent.aboutGoals, vi: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">Goals (EN)</Label>
                  <Textarea
                    rows={3}
                    value={draftContent.aboutGoals.en}
                    onChange={(e) =>
                      setDraftContent({
                        ...draftContent,
                        aboutGoals: { ...draftContent.aboutGoals, en: e.target.value },
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <Label className="mb-1">Contact Email</Label>
                <Input
                  type="email"
                  value={draftContent.contactEmail}
                  onChange={(e) =>
                    setDraftContent({ ...draftContent, contactEmail: e.target.value })
                  }
                  className="max-w-md"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button type="submit">{t('common.save')}</Button>
                {savedToast && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <Check className="h-3.5 w-3.5" /> Saved
                  </span>
                )}
              </div>
            </form>
          </Card>
        </TabsContent>

        {/* NEWS CRUD */}
        <TabsContent value="news" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() =>
                setEditingNews({
                  id: '',
                  date: today(),
                  tag: { vi: '', en: '' },
                  title: { vi: '', en: '' },
                  summary: { vi: '', en: '' },
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('common.add')}</span>
            </Button>
          </div>

          <div className="space-y-3">
            {news.length === 0 && <p className="border border-dashed border-[var(--border-strong)] p-5 text-sm text-[var(--text-muted)]">{resourceStatus.news.loading ? (lang === 'vi' ? 'Đang tải tin tức…' : 'Loading news…') : (lang === 'vi' ? 'Chưa có tin tức.' : 'No news yet.')}</p>}
            {news.map((item) => (
              <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {item.date} · {pickText(item.tag, lang)}
                  </span>
                  <h3 className="font-display text-xl font-semibold">
                    {pickText(item.title, lang)}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditingNews(item)}>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t('common.edit')}</span>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="outline" size="sm">
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t('common.delete')}</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('common.delete')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {pickText(item.title, lang)}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                        <AlertDialogAction onClick={() => void deleteNewsItem(item.id).catch((error) => setOperationError(error instanceof Error ? error.message : 'Request failed'))}>
                          {t('common.delete')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ACHIEVEMENTS CRUD */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() =>
                setEditingAch({
                  id: '',
                  date: today(),
                  title: { vi: '', en: '' },
                  description: { vi: '', en: '' },
                  imageLabel: '',
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('common.add')}</span>
            </Button>
          </div>

          <div className="space-y-3">
            {achievements.length === 0 && <p className="border border-dashed border-[var(--border-strong)] p-5 text-sm text-[var(--text-muted)]">{resourceStatus.achievements.loading ? (lang === 'vi' ? 'Đang tải thành tựu…' : 'Loading achievements…') : (lang === 'vi' ? 'Chưa có thành tựu.' : 'No achievements yet.')}</p>}
            {achievements.map((ach) => (
              <Card key={ach.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <span className="text-xs text-[var(--text-muted)]">{ach.date}</span>
                  <h3 className="font-display text-xl font-semibold">
                    {pickText(ach.title, lang)}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditingAch(ach)}>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t('common.edit')}</span>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="outline" size="sm">
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t('common.delete')}</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('common.delete')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {pickText(ach.title, lang)}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                        <AlertDialogAction onClick={() => void deleteAchievement(ach.id).catch((error) => setOperationError(error instanceof Error ? error.message : 'Request failed'))}>
                          {t('common.delete')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* EVENTS CRUD */}
        <TabsContent value="events" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              onClick={() =>
                setEditingEvent({
                  id: '',
                  name: { vi: '', en: '' },
                  date: today(),
                  location: { vi: '', en: '' },
                  category: 'online',
                  status: 'upcoming',
                  description: { vi: '', en: '' },
                  imageLabel: '',
                  imageUrl: '',
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('common.add')}</span>
            </Button>
          </div>

          <div className="space-y-3">
            {events.length === 0 && <p className="border border-dashed border-[var(--border-strong)] p-5 text-sm text-[var(--text-muted)]">{resourceStatus.events.loading ? (lang === 'vi' ? 'Đang tải sự kiện…' : 'Loading events…') : (lang === 'vi' ? 'Chưa có sự kiện.' : 'No events yet.')}</p>}
            {events.map((evt) => (
              <Card key={evt.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-20 shrink-0 overflow-hidden border border-[var(--border-strong)] bg-[#202A56]">
                    {evt.imageUrl ? (
                      <img
                        src={evt.imageUrl}
                        alt={pickText(evt.name, lang)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#F7E4A4]">
                        <ImagePlus className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-xs text-[var(--text-muted)]">
                      {evt.date} · {pickText(evt.location, lang)}
                    </span>
                    <h3 className="font-display text-xl font-semibold">
                      {pickText(evt.name, lang)}
                    </h3>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditingEvent(evt)}>
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t('common.edit')}</span>
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button type="button" variant="outline" size="sm">
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{t('common.delete')}</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('common.delete')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {pickText(evt.name, lang)}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                        <AlertDialogAction onClick={() => void deleteEvent(evt.id).catch((error) => setOperationError(error instanceof Error ? error.message : 'Request failed'))}>
                          {t('common.delete')}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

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
              setOperationError('');
              void saveNewsItem(editingNews).then(() => setEditingNews(null)).catch((error) => setOperationError(error instanceof Error ? error.message : 'Could not save news.'));
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1">Date</Label>
                <Input
                  type="date"
                  required
                  value={editingNews.date}
                  onChange={(e) => setEditingNews({ ...editingNews, date: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-1">Tag (VI / EN)</Label>
                <Input
                  required
                  value={editingNews.tag.vi}
                  onChange={(e) =>
                    setEditingNews({
                      ...editingNews,
                      tag: { vi: e.target.value, en: e.target.value },
                    })
                  }
                />
              </div>
            </div>
            <div>
              <Label className="mb-1">Title (VI)</Label>
              <Input
                required
                value={editingNews.title.vi}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    title: { ...editingNews.title, vi: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1">Title (EN)</Label>
              <Input
                required
                value={editingNews.title.en}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    title: { ...editingNews.title, en: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1">Summary (VI)</Label>
              <Textarea
                rows={2}
                required
                value={editingNews.summary.vi}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    summary: { ...editingNews.summary, vi: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1">Summary (EN)</Label>
              <Textarea
                rows={2}
                required
                value={editingNews.summary.en}
                onChange={(e) =>
                  setEditingNews({
                    ...editingNews,
                    summary: { ...editingNews.summary, en: e.target.value },
                  })
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingNews(null)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit">{t('common.save')}</Button>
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
              setOperationError('');
              void saveAchievement(editingAch).then(() => setEditingAch(null)).catch((error) => setOperationError(error instanceof Error ? error.message : 'Could not save achievement.'));
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1">Date</Label>
                <Input
                  type="date"
                  required
                  value={editingAch.date}
                  onChange={(e) => setEditingAch({ ...editingAch, date: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-1">Badge Label</Label>
                <Input
                  value={editingAch.imageLabel ?? ''}
                  onChange={(e) => setEditingAch({ ...editingAch, imageLabel: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="mb-1">Title (VI)</Label>
              <Input
                required
                value={editingAch.title.vi}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    title: { ...editingAch.title, vi: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1">Title (EN)</Label>
              <Input
                required
                value={editingAch.title.en}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    title: { ...editingAch.title, en: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1">Description (VI)</Label>
              <Textarea
                rows={2}
                required
                value={editingAch.description.vi}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    description: { ...editingAch.description, vi: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="mb-1">Description (EN)</Label>
              <Textarea
                rows={2}
                required
                value={editingAch.description.en}
                onChange={(e) =>
                  setEditingAch({
                    ...editingAch,
                    description: { ...editingAch.description, en: e.target.value },
                  })
                }
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingAch(null)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit">{t('common.save')}</Button>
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
              setOperationError('');
              void saveEvent(editingEvent).then(() => setEditingEvent(null)).catch((error) => setOperationError(error instanceof Error ? error.message : 'Could not save event.'));
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label className="mb-1">Date</Label>
                <Input
                  type="date"
                  required
                  value={editingEvent.date}
                  onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-1">Category</Label>
                <Select
                  value={editingEvent.category}
                  onValueChange={(v) =>
                    setEditingEvent({
                      ...editingEvent,
                      category: v as EventItem['category'],
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                    <SelectItem value="festival">Festival</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1">Status</Label>
                <Select
                  value={editingEvent.status}
                  onValueChange={(v) =>
                    setEditingEvent({
                      ...editingEvent,
                      status: v as EventItem['status'],
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1">Event Name (VI)</Label>
                <Input
                  required
                  value={editingEvent.name.vi}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      name: { ...editingEvent.name, vi: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-1">Event Name (EN)</Label>
                <Input
                  required
                  value={editingEvent.name.en}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      name: { ...editingEvent.name, en: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label className="mb-1">Location (VI)</Label>
                <Input
                  required
                  value={editingEvent.location.vi}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      location: { ...editingEvent.location, vi: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <Label className="mb-1">Location (EN)</Label>
                <Input
                  required
                  value={editingEvent.location.en}
                  onChange={(e) =>
                    setEditingEvent({
                      ...editingEvent,
                      location: { ...editingEvent.location, en: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div>
              <Label className="mb-1">Description (VI)</Label>
              <Textarea
                rows={2}
                required
                value={editingEvent.description.vi}
                onChange={(e) =>
                  setEditingEvent({
                    ...editingEvent,
                    description: { ...editingEvent.description, vi: e.target.value },
                  })
                }
              />
            </div>

            <div>
              <Label className="mb-1">Description (EN)</Label>
              <Textarea
                rows={2}
                required
                value={editingEvent.description.en}
                onChange={(e) =>
                  setEditingEvent({
                    ...editingEvent,
                    description: { ...editingEvent.description, en: e.target.value },
                  })
                }
              />
            </div>

            {/* Event Image & Badge */}
            <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-1">Event Image URL / Path</Label>
                  <Input
                    placeholder="/mock/celestial-stage.jpg hoặc https://..."
                    value={editingEvent.imageUrl ?? ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, imageUrl: e.target.value })
                    }
                  />
                </div>
                <div>
                  <Label className="mb-1">Image Badge Label</Label>
                  <Input
                    placeholder="WINTER LIVE"
                    value={editingEvent.imageLabel ?? ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, imageLabel: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-contrast)] px-3 py-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingEventImage ? (lang === 'vi' ? 'Đang tải…' : 'Uploading…') : (lang === 'vi' ? 'Tải ảnh từ máy' : 'Upload image')}</span>
                  <input
                    type="file"
                    accept="image/avif,image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploadingEventImage}
                    onChange={(e) => { const file = e.target.files?.[0]; if (file) void handleEventImageUpload(file); e.target.value = ''; }}
                  />
                </label>

                {[
                  { label: 'Stage', src: MOCK_MEDIA.celestialStage },
                  { label: 'Mika', src: MOCK_MEDIA.characterKeyVisual },
                  { label: 'Album', src: MOCK_MEDIA.merch.albums },
                  { label: 'Standee', src: MOCK_MEDIA.merch.standee },
                  { label: 'Print', src: MOCK_MEDIA.merch.prints },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setEditingEvent({ ...editingEvent, imageUrl: preset.src })}
                    className={`border px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase transition ${
                      editingEvent.imageUrl === preset.src
                        ? 'border-[var(--border-strong)] bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {editingEvent.imageUrl && (
                <div className="relative aspect-[16/7] w-full overflow-hidden border border-[var(--border-strong)] bg-[#202A56]">
                  <img
                    src={editingEvent.imageUrl}
                    alt="Event preview"
                    className="h-full w-full object-cover"
                  />
                  {editingEvent.imageLabel && (
                    <span className="absolute bottom-2 left-2 bg-[#202A56]/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#F7E4A4]">
                      {editingEvent.imageLabel}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingEvent(null)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={uploadingEventImage}>{t('common.save')}</Button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
};
