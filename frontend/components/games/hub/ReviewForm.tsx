'use client';

import { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { cn, getScoreLabel } from '@/lib/utils';
import { createGameRating } from '@/lib/api';
import { useUIStore } from '@/store/uiStore';
import { PLAY_STATUS_LABELS } from '@/lib/playStatus';
import type { PlayStatus, UserRating } from '@/types';
import PlatformIcon, { shortPlatform } from './PlatformIcon';

function ScoreSelector({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value ?? 0;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between sm:justify-start sm:gap-1" onMouseLeave={() => setHover(null)}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            className="p-0.5 cursor-pointer"
            aria-label={`Score ${n}`}
            aria-pressed={value === n}
          >
            <Star
              className={cn('w-6 h-6 transition-colors', n <= display ? 'text-(--brand-green)' : 'text-(--muted3)')}
              fill={n <= display ? 'currentColor' : 'none'}
            />
          </button>
        ))}
      </div>
      <span className={display > 0 ? 'text-sm font-bold text-(--brand-green)' : 'text-xs leading-5 text-(--muted2)'}>
        {display > 0 ? `${display}/10 · ${getScoreLabel(display)}` : '1 = Unplayable, 10 = Masterpiece'}
      </span>
    </div>
  );
}

/** One-of-several pills; clicking the chosen one clears it. */
function Choices<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: Array<[T, React.ReactNode]>;
  value: T | null;
  onChange: (v: T | null) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xs text-text-muted mb-2">{label}</legend>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {options.map(([id, text]) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onChange(value === id ? null : id)}
            className={cn(
              'inline-flex items-center justify-center gap-2 px-3 py-2 sm:py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-colors',
              value === id
                ? 'border-(--brand-green) bg-(--brand-green)/15 text-(--brand-green)'
                : 'border-border text-text-muted hover:border-(--brand-green)',
            )}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function ReviewForm({
  slug,
  platforms,
  existing,
  onSaved,
  onCancel,
  autoFocus,
}: {
  slug: string;
  /** Platforms the game is on */
  platforms: string[];
  existing: UserRating | null;
  onSaved: (saved: UserRating) => void;
  onCancel?: () => void;
  /** Focus the text box on mount (used when opened from the "Write a review" button) */
  autoFocus?: boolean;
}) {
  const { addToast } = useUIStore();
  const [score, setScore] = useState<number | null>(existing?.score ?? null);
  const [body, setBody] = useState(existing?.body ?? '');
  const [platform, setPlatform] = useState<string | null>(existing?.platform ?? null);
  const [playStatus, setPlayStatus] = useState<PlayStatus | null>(existing?.playStatus ?? null);
  const [spoilers, setSpoilers] = useState(existing?.containsSpoilers ?? false);
  const [saving, setSaving] = useState(false);

  // The form stays open until the server confirms, so a failed save never loses the text.
  const handleSubmit = async () => {
    if (!score) return;
    setSaving(true);
    const res = await createGameRating(slug, {
      score,
      body: body.trim() || undefined,
      platform,
      playStatus,
      containsSpoilers: spoilers,
    });
    setSaving(false);
    if (res.success && res.data) {
      addToast({ type: 'success', message: existing ? 'Review updated' : 'Review posted!' });
      onSaved(res.data);
    } else {
      addToast({ type: 'error', message: res.error || 'Failed to save review. Your text is still here.' });
    }
  };

  return (
    <div className="mb-6 overflow-hidden rounded-2xl border border-border bg-bg-surface">
      <h3 className="flex items-center gap-2 border-b border-border px-5 py-3.5 text-sm font-bold text-text-primary">
        <Star className="w-4 h-4 text-(--brand-green)" />
        {existing ? 'Update your review' : 'Write a review'}
      </h3>

      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,25rem)_1fr] lg:gap-8">
        {/* Quick picks */}
        <div className="space-y-5">
          <div>
            <p className="text-xs text-text-muted mb-2">Your score</p>
            <ScoreSelector value={score} onChange={setScore} />
          </div>
          {platforms.length > 0 && (
            <Choices label="Played on (optional)" options={platforms.map((p) => [p, <><PlatformIcon platform={p} /> {shortPlatform(p)}</>])} value={platform} onChange={setPlatform} />
          )}
          <Choices
            label="How far did you get? (optional)"
            options={Object.entries(PLAY_STATUS_LABELS) as Array<[PlayStatus, string]>}
            value={playStatus}
            onChange={setPlayStatus}
          />
        </div>

        {/* Writing */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-2 text-xs text-text-muted">
            <span>Your review (optional)</span>
            <span>{body.length}/1000</span>
          </div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={1000}
            rows={6}
            autoFocus={autoFocus}
            aria-label="Your review"
            placeholder="What stood out? What let you down?"
            className="w-full flex-1 px-4 py-3 bg-bg-primary border border-border rounded-xl text-sm leading-relaxed text-text-primary outline-none focus:border-(--brand-green) resize-none placeholder:text-(--muted2)"
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-2 text-xs text-text-muted cursor-pointer">
          <input type="checkbox" checked={spoilers} onChange={(e) => setSpoilers(e.target.checked)} className="w-4 h-4 accent-(--brand-green)" />
          Contains spoilers
        </label>
        <div className="flex flex-col-reverse items-center gap-2 sm:ml-auto sm:flex-row sm:justify-end sm:gap-3">
          {!score && <span className="text-xs text-text-muted">Pick a score to post</span>}
          {onCancel && (
            <button type="button" onClick={onCancel} className="px-4 py-2 text-text-muted text-sm font-semibold cursor-pointer hover:text-text-primary">
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || !score}
            className="btn-primary w-full sm:w-auto justify-center min-h-11 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {existing ? 'Update' : 'Post Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
