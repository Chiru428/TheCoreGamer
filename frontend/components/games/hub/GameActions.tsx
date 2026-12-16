'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { Bookmark, Check, Heart, Share2 } from 'lucide-react';
import { fetchListMembership, addItemToList, removeItemFromList } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { isGameReleased } from '@/lib/gameRelease';
import { cn } from '@/lib/utils';
import SaveToListDropdown from '@/components/public/lists/SaveToListDropdown';
import type { GameHubData, ReadingListMembership, SystemListType } from '@/types';

const ACTIONS = [
  { type: 'FAVORITES', label: 'Favorite', Icon: Heart },
  { type: 'PLAYED', label: 'Played', Icon: Check },
  { type: 'WISHLIST', label: 'Wishlist', Icon: Bookmark },
] as const;

const BUTTON =
  'flex items-center gap-1.5 h-8 pl-2.5 pr-3 rounded-full text-[13px] font-semibold whitespace-nowrap transition-transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100';

interface Props {
  game: GameHubData;
  slug: string;
  className?: string;
}

/** One-click default lists, custom lists and share, shown in the game hero. */
export default function GameActions({ game, slug, className }: Props) {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { addToast } = useUIStore();
  // Signed-out visitors get a sign-in card for the list they clicked.
  const [signInFor, setSignInFor] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!signInFor) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Element;
      // The list buttons handle their own clicks (open, switch or close).
      if (!cardRef.current?.contains(target) && !target.closest('[data-list-action]')) setSignInFor(null);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSignInFor(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [signInFor]);
  // Saves run one after another in the background, so quick repeat clicks stay in order.
  const queue = useRef<Promise<void>>(Promise.resolve());
  // Real item ids returned by saves, for a remove queued before the cache was updated.
  const savedIds = useRef(new Map<string, string>());

  // Same key as SaveToListDropdown, so both share one request and one cache.
  const { data, mutate } = useSWR(
    isAuthenticated ? ['user-lists-with-items', undefined, game.id] : null,
    async (): Promise<ReadingListMembership[]> => {
      const res = await fetchListMembership({ gameId: game.id });
      return res.data ?? [];
    }
  );

  const released = isGameReleased(game);

  const toggle = (type: SystemListType, label: string) => {
    if (!isAuthenticated) {
      setSignInFor((open) => (open === label ? null : label));
      return;
    }
    const list = data?.find((l) => l.systemType === type);
    if (!list) {
      addToast({ type: 'error', message: "Couldn't load your lists. Please try again." });
      mutate();
      return;
    }

    const wasSaved = !!list.itemId;
    const key = `${game.id}:${list.id}`;

    // Update the screen first (marking as played also clears Wishlist).
    mutate(
      (cur) => (cur ?? []).map((l) => {
        if (l.id === list.id) return { ...l, itemId: wasSaved ? null : 'optimistic' };
        if (type === 'PLAYED' && !wasSaved && l.systemType === 'WISHLIST') return { ...l, itemId: null };
        return l;
      }),
      { revalidate: false }
    );
    addToast({ type: 'success', message: wasSaved ? `Removed from ${list.name}` : `Added to ${list.name}` });

    queue.current = queue.current.then(async () => {
      let error: string | undefined;
      if (wasSaved) {
        const itemId = savedIds.current.get(key) ?? list.itemId!;
        // Still 'optimistic' means the earlier add failed, so there is nothing to remove.
        if (itemId === 'optimistic') return;
        const res = await removeItemFromList(list.id, itemId);
        if (res.success) savedIds.current.delete(key);
        else error = res.error || 'Failed to update list';
      } else {
        const res = await addItemToList(list.id, { gameId: game.id });
        const itemId = res.data?.id;
        if (res.success && itemId) {
          savedIds.current.set(key, itemId);
          await mutate(
            (cur) => (cur ?? []).map((l) => (l.id === list.id && l.itemId === 'optimistic' ? { ...l, itemId } : l)),
            { revalidate: false }
          );
        } else error = res.error || 'Failed to update list';
      }
      if (error) {
        addToast({ type: 'error', message: error });
        await mutate(); // Reload, so the buttons show what was really saved.
      }
    }).catch(() => {
      addToast({ type: 'error', message: 'Failed to update list' });
      mutate();
    });
  };

  const share = async () => {
    const url = `${window.location.origin}/games/${slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: game.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        addToast({ type: 'success', message: 'Link copied' });
      }
    } catch (err) {
      // Closing the share sheet is not an error.
      if (err instanceof Error && err.name === 'AbortError') return;
      addToast({ type: 'error', message: "Couldn't share this link" });
    }
  };

  return (
    <div className={cn('relative flex flex-wrap md:flex-nowrap items-center gap-2', className)}>
      {ACTIONS.map(({ type, label, Icon }) => {
        const active = !!data?.find((l) => l.systemType === type)?.itemId;
        const locked = type === 'PLAYED' && !released && !active;
        return (
          <button
            key={type}
            type="button"
            onClick={() => toggle(type, label)}
            data-list-action
            aria-expanded={isAuthenticated ? undefined : signInFor === label}
            disabled={authLoading || locked || (isAuthenticated && !data)}
            aria-pressed={active}
            aria-label={label}
            title={locked ? "This game isn't released yet" : label}
            className={cn(BUTTON, active ? 'bg-white text-[#2453A4]' : 'bg-white/15 text-white hover:bg-white/25')}
          >
            <Icon className={cn('w-4 h-4', active && type !== 'PLAYED' && 'fill-current')} />
            {/* The label never changes, so the row keeps its width; state shows in the fill. */}
            <span>{label}</span>
          </button>
        );
      })}
      <SaveToListDropdown gameId={game.id} align="left" compact />
      <button
        type="button"
        onClick={share}
        className={cn(BUTTON, 'w-8 shrink-0 justify-center px-0 bg-white/15 text-white hover:bg-white/25')}
        aria-label="Share"
        title="Share"
      >
        <Share2 className="w-4 h-4" />
      </button>

      {signInFor && !isAuthenticated && (
        <div
          ref={cardRef}
          role="dialog"
          aria-label="Sign in"
          className="absolute bottom-full left-0 mb-2 w-64 max-md:left-1/2 max-md:-translate-x-1/2 rounded-xl border border-white/20 bg-[#1c3e8a] p-4 text-left text-sm text-white shadow-2xl z-50"
        >
          <Link href={`/auth/login?callbackUrl=/games/${slug}`} className="font-semibold text-[#62e3a5] hover:underline">
            Sign in
          </Link>{' '}
          to save this game to your {signInFor}.
        </div>
      )}
    </div>
  );
}
