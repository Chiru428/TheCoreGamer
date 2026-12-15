'use client';

import { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { cn, getScoreLabel } from '@/lib/utils';
import { createGameRating } from '@/lib/api';
import { useUIStore } from '@/store/uiStore';
import { useSession } from 'next-auth/react';
import type { UserRating } from '@/types';

function ScoreSelector({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value ?? 0;

  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex gap-0.5 sm:gap-1" onMouseLeave={() => setHover(null)}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            className="p-0.5"
            aria-label={`Score ${n}`}
          >
            <Star
              className={cn('w-5 h-5 sm:w-6 sm:h-6 transition-colors', n <= display ? 'text-accent' : 'text-border')}
              fill={n <= display ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
      {display > 0 && (
        <span className="text-sm font-bold text-text-primary whitespace-nowrap">
          {display}/10 · {getScoreLabel(display)}
        </span>
      )}
    </div>
  );
}

export default function ReviewForm({
  slug,
  existing,
  onSaved,
  onCancel,
  autoFocus,
}: {
  slug: string;
  existing: UserRating | null;
  onSaved: (saved: UserRating) => void;
  onCancel?: () => void;
  /** Focus the text box on mount (used when opened from the "Write a review" button) */
  autoFocus?: boolean;
}) {
  const { addToast } = useUIStore();
  const { data: session } = useSession();
  const [score, setScore] = useState<number | null>(existing?.score ?? null);
  const [body, setBody] = useState(existing?.body ?? '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!score) {
      addToast({ type: 'error', message: 'Please select a score (1–10)' });
      return;
    }
    setSaving(true);

    // Build an optimistic rating immediately so the parent can close the
    // form and show the card without waiting for the API round-trip.
    const optimistic: UserRating = {
      ...(existing ?? ({} as UserRating)),
      id: existing?.id ?? `optimistic-${Date.now()}`,
      userId: existing?.userId ?? session?.user?.id ?? '',
      gameId: existing?.gameId ?? '',
      score,
      body: body.trim() || null,
      helpfulCount: existing?.helpfulCount ?? 0,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      myVote: existing?.myVote ?? null,
      user: existing?.user ?? {
        id: session?.user?.id ?? '',
        username: (session?.user as any)?.username ?? session?.user?.name ?? '',
        displayName: session?.user?.name ?? '',
        avatarUrl: session?.user?.image ?? null,
      },
    } as unknown as UserRating;
    onSaved(optimistic);

    const res = await createGameRating(slug, { score, body: body.trim() || undefined });
    setSaving(false);
    if (res.success && res.data) {
      addToast({ type: 'success', message: existing ? 'Review updated' : 'Review posted!' });
      // Replace the optimistic card with the real server data
      onSaved(res.data);
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to save review' });
    }
  };

  return (
    <div className="p-4 bg-bg-surface rounded-none mb-6">
      <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
        <Star className="w-4 h-4 text-accent" />
        {existing ? 'Update your review' : 'Write a review'}
      </h3>
      <div className="mb-3">
        <p className="text-xs text-text-muted mb-2">Score (1 = Unplayable, 10 = Masterpiece)</p>
        <ScoreSelector value={score} onChange={setScore} />
      </div>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={1000}
        rows={4}
        autoFocus={autoFocus}
        placeholder="Share your thoughts... (optional)"
        className="w-full px-3 py-2 bg-bg-primary border border-border rounded-lg text-sm text-text-primary outline-none focus:border-accent resize-none placeholder:text-text-muted"
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-text-muted">{body.length}/1000</span>
        <div className="flex gap-2">
          {onCancel && (
            <button
              onClick={onCancel}
              className="px-4 py-2 bg-transparent text-text-muted rounded-lg text-sm font-semibold hover:text-text-primary transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={saving || !score}
            className="px-4 py-2 bg-accent text-white rounded-lg text-sm font-semibold disabled:opacity-50 hover:bg-accent/90 transition-colors flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {existing ? 'Update' : 'Post Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
