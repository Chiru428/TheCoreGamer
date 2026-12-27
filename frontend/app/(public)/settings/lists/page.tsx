'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useSWR from 'swr';
import { fetchUserLists, createReadingList, updateReadingList, deleteReadingList } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { ListChecks, Plus, Pencil, Trash2, Globe, Lock, Newspaper } from 'lucide-react';
import GameListCards from '@/components/public/lists/GameListCards';
import type { ReadingList } from '@/types';
import PageHeader from '@/components/settings/PageHeader';

interface ListFormState {
  name: string;
  description: string;
  isPublic: boolean;
}

const EMPTY_FORM: ListFormState = { name: '', description: '', isPublic: false };

export default function SettingsListsPage() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { addToast } = useUIStore();
  const router = useRouter();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ReadingList | null>(null);
  const [form, setForm] = useState<ListFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const confirmRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/auth/login?callbackUrl=/settings/lists');
    }
  }, [isLoading, isAuthenticated, router]);

  // Close the delete-confirm popover on outside click or Escape.
  useEffect(() => {
    if (!confirmingId) return;
    const onDown = (e: MouseEvent) => {
      if (confirmRef.current && !confirmRef.current.contains(e.target as Node)) setConfirmingId(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setConfirmingId(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [confirmingId]);

  const { data: lists, isLoading: listsLoading, mutate } = useSWR(
    isAuthenticated ? 'user-lists' : null,
    () => fetchUserLists().then((r) => r.data ?? [])
  );

  if (!isAuthenticated) return null;

  const gameLists = (lists ?? []).filter((l) => l.systemType);
  const articleLists = (lists ?? []).filter((l) => !l.systemType);

  const toggleVisibility = async (list: ReadingList) => {
    const res = await updateReadingList(list.id, { isPublic: !list.isPublic });
    if (res.success) {
      addToast({ type: 'success', message: `${list.name} is now ${list.isPublic ? 'private' : 'public'}` });
      mutate();
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to update list' });
    }
  };

  const openCreateModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (list: ReadingList) => {
    setEditing(list);
    setForm({ name: list.name, description: list.description ?? '', isPublic: list.isPublic });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const name = form.name.trim();
    if (!name) {
      addToast({ type: 'error', message: 'List name is required' });
      return;
    }
    setSaving(true);
    const payload = { name, description: form.description.trim() || undefined, isPublic: form.isPublic };
    const res = editing
      ? await updateReadingList(editing.id, { ...payload, description: payload.description ?? null })
      : await createReadingList(payload);
    setSaving(false);
    if (res.success) {
      addToast({ type: 'success', message: editing ? 'List updated' : 'List created' });
      setModalOpen(false);
      mutate();
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to save list' });
    }
  };

  const handleDelete = async (list: ReadingList) => {
    setConfirmingId(null);
    setDeletingId(list.id);
    const res = await deleteReadingList(list.id);
    setDeletingId(null);
    if (res.success) {
      addToast({ type: 'success', message: 'List deleted' });
      mutate();
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to delete list' });
    }
  };

  // Shared row class
  const rowCls = 'flex items-center gap-4 px-5 py-4 border-b border-border dark:border-white/[0.07] last:border-0 transition-colors';

  // One large picture, with up to two more stacked beside it.
  const collage = (images: (string | null)[]) => (
    <div className={`grid h-full gap-0.5 ${images.length > 1 ? 'grid-cols-[2fr_1fr] grid-rows-2' : ''}`}>
      {images.map((url, i) => (
        <div key={i} className={`overflow-hidden bg-black/5 dark:bg-white/[0.05] grid place-items-center ${i === 0 && images.length > 1 ? 'row-span-2' : ''} ${i === 1 && images.length === 2 ? 'row-span-2' : ''}`}>
          {url ? (
            <img src={url} alt="" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" loading="lazy" />
          ) : (
            <Newspaper className="w-6 h-6 text-text-muted" />
          )}
        </div>
      ))}
    </div>
  );

  const renderCard = (list: ReadingList) => {
    const images = list.coverImageUrls ?? [];
    const count = list.itemCount ?? 0;
    return (
      <div key={list.id} className={`${confirmingId === list.id ? 'relative z-20 ' : ''}group flex flex-col rounded-2xl border border-border bg-white dark:bg-bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-lg motion-reduce:transform-none`}>
        <Link href={`/settings/lists/${list.id}`} className="block flex-1">
          <div className="aspect-[16/9] overflow-hidden rounded-t-[15px]">
            {images.length > 0 ? (
              collage(images)
            ) : (
              <div className="h-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-black/5 dark:bg-white/[0.04]">
                <Plus className="w-6 h-6 text-text-muted" />
                <p className="text-[12px] text-text-muted">Use &quot;Add to list&quot; on an article</p>
              </div>
            )}
          </div>
          <div className="px-4 pt-3">
            <p className="font-bold text-[16px] text-text-primary truncate group-hover:text-accent transition-colors">{list.name}</p>
            {list.description && <p className="text-[13px] text-text-muted truncate mt-0.5">{list.description}</p>}
          </div>
        </Link>

        <div className="flex items-center justify-between gap-2 pl-4 pr-2 py-2">
          <div className="flex items-center gap-1.5 min-w-0 text-[12px] text-text-muted">
            <span className="whitespace-nowrap">{count} {count === 1 ? 'article' : 'articles'}</span>
            <span aria-hidden>·</span>
            <button type="button" onClick={() => toggleVisibility(list)} title={list.isPublic ? 'Make private' : 'Make public'} className="inline-flex items-center gap-1 hover:text-accent transition-colors">
              {list.isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {list.isPublic ? 'Public' : 'Private'}
            </button>
          </div>
          <div className="flex items-center shrink-0">
            <Button variant="ghost" size="sm" icon={<Pencil className="w-4 h-4" />} onClick={() => openEditModal(list)} aria-label="Edit list" />
            <div className="relative" ref={confirmingId === list.id ? confirmRef : undefined}>
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 className="w-4 h-4" />}
            loading={deletingId === list.id}
            onClick={() => setConfirmingId((id) => (id === list.id ? null : list.id))}
            className="text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
            aria-label="Delete list"
            aria-haspopup="dialog"
            aria-expanded={confirmingId === list.id}
          />
          {confirmingId === list.id && (
            <div
              className="absolute right-0 bottom-full mb-2 w-64 z-50 overflow-hidden rounded-2xl border border-border bg-white dark:bg-bg-surface p-4 shadow-2xl"
              role="dialog"
              aria-label="Confirm delete list"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-danger" aria-hidden />
              <div className="flex items-start gap-3 mb-4 mt-1">
                <span className="w-9 h-9 shrink-0 rounded-xl grid place-items-center bg-danger/15 text-danger">
                  <Trash2 className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-text-primary break-words">Delete &ldquo;{list.name}&rdquo;?</p>
                  <p className="text-[12px] text-text-muted mt-0.5">This cannot be undone.</p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => setConfirmingId(null)} className="!rounded-full border border-border hover:!border-accent hover:!text-accent">Cancel</Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(list)} className="!rounded-full">Delete</Button>
              </div>
            </div>
          )}
        </div>
          </div>
        </div>
      </div>
    );
  };

  const listsBox = 'rounded-2xl border border-border bg-white dark:bg-bg-surface overflow-hidden';

  return (
    <div className="w-full space-y-6" style={{ fontFamily: "'Gibson', sans-serif" }}>

      {listsLoading ? (
        <div className="rounded-2xl border border-border bg-white dark:bg-bg-surface overflow-hidden">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={rowCls}>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 rounded bg-gray-200 dark:bg-white/[0.06] animate-pulse" />
                <div className="h-3 w-32 rounded bg-gray-200 dark:bg-white/[0.06] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <PageHeader icon={ListChecks} title="My Lists" description="Your game lists and article collections." />

          <section className="space-y-3">
            <div>
              <h3 className="text-[18px] font-bold text-text-primary">Game Lists</h3>
              <p className="text-[13px] text-text-muted mt-0.5">Your favorites, played games and wishlist.</p>
            </div>
            <GameListCards lists={gameLists} onToggleVisibility={toggleVisibility} />
          </section>

          <section className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-[18px] font-bold text-text-primary">Article Lists</h3>
                <p className="text-[13px] text-text-muted mt-0.5">Organize articles into custom collections.</p>
              </div>
              <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={openCreateModal} className="shrink-0 whitespace-nowrap !bg-accent !text-white">New List</Button>
            </div>
            {articleLists.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{articleLists.map(renderCard)}</div>
            ) : (
              <div className={listsBox + ' py-12 text-center'}>
                <ListChecks className="w-10 h-10 text-text-muted mb-3 mx-auto" />
                <p className="text-[14px] text-text-muted">No article lists yet.</p>
              </div>
            )}
          </section>
        </>
      )}

      {/* ── Modal ── */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit List' : 'New List'} size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-[14px] font-medium text-text-primary mb-1.5">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              maxLength={100}
              placeholder="e.g. Best RPG guides"
              className="w-full bg-gray-50 dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.08] focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 text-black dark:text-white rounded-xl px-4 py-3 text-[14px] outline-none transition-all placeholder:text-gray-400"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-[14px] font-medium text-text-primary mb-1.5">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              maxLength={500}
              rows={3}
              placeholder="What's this list about?"
              className="w-full bg-gray-50 dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.08] focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/40 text-black dark:text-white rounded-xl px-4 py-3 text-[14px] outline-none transition-all placeholder:text-gray-400 resize-y"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={saving} variant="auth" onClick={handleSave}>{editing ? 'Save' : 'Create'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
