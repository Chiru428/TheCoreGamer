'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import useSWR, { useSWRConfig } from 'swr';
import { Reorder } from 'framer-motion';
import { Check, ChevronLeft, GripVertical, Pencil, Trash2, X, ListChecks } from 'lucide-react';
import { fetchUserList, removeItemsFromList, reorderListItems } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';
import PostCard from '@/components/blog/PostCard';
import GameListGrid from '@/components/public/lists/GameListGrid';
import { GAME_LIST_ICONS } from '@/components/public/lists/GameListCards';
import type { ReadingListItem } from '@/types';
import PageHeader from '@/components/settings/PageHeader';
import { ListDetailSkeleton } from '@/components/settings/Skeletons';
import EmptyState from '@/components/ui/empty/EmptyState';

const TOOL =
  'inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-border text-[13px] font-semibold text-text-primary hover:border-accent hover:text-accent transition-colors';

/** Three lines of a long description, with a toggle for the rest. */
function ClampedText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  // Whether it overflows depends on the screen width, so measure it.
  useEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const observer = new ResizeObserver(() => setOverflows(el.scrollHeight > el.clientHeight + 1));
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, open]);

  return (
    <>
      <p ref={ref} className={cn('whitespace-pre-line', !open && 'line-clamp-3')}>{text}</p>
      {overflows && (
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-1 font-semibold text-accent hover:underline">
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
    </>
  );
}

export default function ListDetailPage() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useUIStore();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/auth/login?callbackUrl=/settings/lists/${id}`);
    }
  }, [isLoading, isAuthenticated, router, id]);

  const { data: list, isLoading: listLoading, mutate } = useSWR(
    isAuthenticated ? `user-list-${id}` : null,
    () => fetchUserList(id).then((r) => r.data ?? null)
  );

  const [items, setItems] = useState<ReadingListItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  /** Last card clicked, the start of a Shift-click range. */
  const anchor = useRef<string | null>(null);
  const { mutate: mutateKey } = useSWRConfig();

  useEffect(() => {
    if (list?.items) setItems(list.items);
  }, [list]);

  const stopEditing = () => {
    setEditing(false);
    setSelected(new Set());
    anchor.current = null;
  };

  /** Takes the items off screen at once and saves in one request. */
  const remove = async (ids: string[]) => {
    if (!list || ids.length === 0) return;
    const gone = new Set(ids);
    const rest = items.filter((i) => !gone.has(i.id));
    setItems(rest);
    setSelected(new Set());
    if (rest.length === 0) setEditing(false);
    mutate({ ...list, items: rest }, { revalidate: false });

    const res = await removeItemsFromList(id, ids);
    if (res.success) {
      addToast({ type: 'success', message: ids.length === 1 ? 'Item removed' : `${ids.length} items removed` });
      // The counts and covers on the list cards changed too.
      mutateKey('user-lists');
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to remove' });
      mutate();
    }
  };

  const select = (item: ReadingListItem, range: boolean) => {
    const to = items.findIndex((i) => i.id === item.id);
    const from = range && anchor.current ? items.findIndex((i) => i.id === anchor.current) : -1;
    setSelected((prev) => {
      const next = new Set(prev);
      if (from >= 0) items.slice(Math.min(from, to), Math.max(from, to) + 1).forEach((i) => next.add(i.id));
      else if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
    anchor.current = item.id;
  };

  // Escape leaves edit mode, Delete removes what is picked.
  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopEditing();
      if (e.key === 'Delete') remove([...selected]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!isAuthenticated) return null;

  const handleReorder = async (newOrder: ReadingListItem[]) => {
    setItems(newOrder);
    const res = await reorderListItems(id, newOrder.map((it) => it.id));
    if (!res.success) {
      addToast({ type: 'error', message: 'Failed to save order' });
      mutate();
    }
  };

  if (listLoading) return <ListDetailSkeleton />;

  if (!list) {
    return (
      <div className="w-full px-4 py-8">
        <p className="text-text-muted mb-2">List not found.</p>
        <Link href="/settings/lists" className="text-accent hover:underline text-sm">Back to lists</Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 pt-0 pb-8">
      <Link href="/settings/lists" className="inline-flex items-center gap-1.5 text-text-muted hover:text-accent transition-colors mb-6 font-medium">
        <ChevronLeft className="w-5 h-5 -ml-1" /> Back to lists
      </Link>

      <div className="mb-6">
        <PageHeader
          icon={list.systemType ? GAME_LIST_ICONS[list.systemType] : ListChecks}
          title={list.name}
          description={list.description ? <ClampedText text={list.description} /> : `${items.length} ${list.systemType ? 'game' : 'article'}${items.length === 1 ? '' : 's'}`}
          action={
            !editing && items.length > 0 && (
              <button type="button" onClick={() => setEditing(true)} className={cn(TOOL, 'h-10 px-5 text-[14px] border-accent bg-accent text-white hover:text-white hover:opacity-90')}>
                <Pencil className="w-4 h-4" /> Edit
              </button>
            )
          }
        />
      </div>

      {editing && (
        // Stays in reach while scrolling a long list.
        <div
          className="sticky z-30 mb-4 flex flex-wrap items-center justify-end gap-2 rounded-2xl border border-border bg-white dark:bg-bg-surface px-3 py-2 shadow-lg"
          style={{ top: 'var(--sticky-offset, 90px)' }}
        >
          <p className="mr-auto text-[14px] font-semibold text-text-primary" aria-live="polite">
            {selected.size} selected
            <span className="hidden md:inline font-normal text-text-muted"> · Shift-click picks a range</span>
          </p>
          <button type="button" onClick={() => setSelected(selected.size === items.length ? new Set() : new Set(items.map((i) => i.id)))} className={TOOL}>
            <Check className="w-4 h-4" /> {selected.size === items.length ? 'Clear' : 'Select all'}
          </button>
          <button type="button" onClick={() => remove([...selected])} disabled={selected.size === 0} className={cn(TOOL, 'border-danger bg-danger text-white hover:text-white hover:opacity-90 disabled:opacity-40')}>
            <Trash2 className="w-4 h-4" /> Remove{selected.size > 0 ? ` (${selected.size})` : ''}
          </button>
          <button type="button" onClick={stopEditing} className={TOOL}>
            <X className="w-4 h-4" /> Done
          </button>
        </div>
      )}

      {list.systemType ? (
        <GameListGrid items={items} onRemove={(item) => remove([item.id])} selected={editing ? selected : undefined} onSelect={select} />
      ) : items.length === 0 ? (
        <EmptyState
          scene="scroll"
          title="This list is empty"
          description={<>Use &quot;Add to list&quot; on an article to add it here.</>}
          className="bg-white dark:bg-bg-surface"
        />
      ) : editing ? (
        <div className="space-y-2">
          {items.map((item) => {
            const picked = selected.has(item.id);
            return (
              <div key={item.id} className={cn('relative flex items-center gap-3 rounded-xl border bg-white dark:bg-bg-surface px-3', picked ? 'border-accent ring-1 ring-accent' : 'border-border')}>
                <span className={cn('w-6 h-6 shrink-0 rounded-full grid place-items-center border-2', picked ? 'bg-accent border-accent text-white' : 'border-border')}>
                  {picked && <Check className="w-3.5 h-3.5" />}
                </span>
                <div className="flex-1 min-w-0 pointer-events-none" inert>
                  {item.article && <PostCard article={item.article} variant="small" showBadge={true} />}
                </div>
                {/* The whole row is the checkbox. */}
                <button type="button" aria-pressed={picked} aria-label={`Select ${item.article?.title ?? 'item'}`} onClick={(e) => select(item, e.shiftKey)} className="absolute inset-0 rounded-xl" />
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <p className="text-xs text-text-muted mb-2">Drag items to reorder.</p>
          <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-2">
            {items.map((item) => (
              <Reorder.Item key={item.id} value={item} className="flex items-center gap-2 bg-white dark:bg-bg-surface border border-border rounded-xl px-2">
                <GripVertical className="w-4 h-4 text-text-muted cursor-grab shrink-0" />
                <div className="flex-1 min-w-0">
                  {item.article && <PostCard article={item.article} variant="small" showBadge={true} />}
                </div>
                <button
                  onClick={() => remove([item.id])}
                  className="p-2 text-text-muted hover:text-danger transition-colors shrink-0"
                  aria-label="Remove from list"
                >
                  <X className="w-4 h-4" />
                </button>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        </>
      )}
    </div>
  );
}
