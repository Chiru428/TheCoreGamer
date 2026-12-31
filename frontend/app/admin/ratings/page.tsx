'use client';

import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { Flag, Trash2, Check } from 'lucide-react';
import { fetchAdminRatings, deleteAdminRating, dismissRatingReports } from '@/lib/api';
import { useUIStore } from '@/store/uiStore';
import { Spinner } from '@/components/ui/Spinner';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { formatRelativeDate } from '@/lib/utils';

export default function AdminRatingsPage() {
  const { addToast } = useUIStore();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'REPORTED' | 'ALL'>('REPORTED');
  const [toDelete, setToDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { data, mutate, isLoading } = useSWR(['admin-ratings', status, page], () => fetchAdminRatings(status, page));
  const ratings = data?.data ?? [];

  const run = async (action: () => Promise<{ success: boolean; error?: string }>, done: string) => {
    setBusy(true);
    const res = await action();
    setBusy(false);
    setToDelete(null);
    addToast(res.success ? { type: 'success', message: done } : { type: 'error', message: res.error || 'Something went wrong' });
    mutate();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Game Ratings Moderation</h1>
      <div className="flex gap-2 mb-4">
        {(['REPORTED', 'ALL'] as const).map((s) => (
          <button key={s} type="button" onClick={() => { setStatus(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${status === s ? 'bg-accent/10 text-accent-light' : 'text-text-muted hover:bg-bg-elevated'}`}>{s}</button>
        ))}
      </div>

      <div className="space-y-3">
        {isLoading && <div className="p-12 flex justify-center"><Spinner className="w-8 h-8 animate-spin text-accent" /></div>}
        {!isLoading && ratings.length === 0 && (
          <div className="p-8 text-center text-text-muted rounded-xl bg-bg-surface border border-border">
            {data && !data.success ? data.error || 'Failed to load ratings' : status === 'REPORTED' ? 'No reported reviews' : 'No ratings yet'}
          </div>
        )}
        {ratings.map((r) => (
          <div key={r.id} className="rounded-xl bg-bg-surface border border-border p-4">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="min-w-0 text-sm">
                <span className="font-medium text-text-primary">{r.username}</span>
                <span className="text-text-muted"> on </span>
                <Link href={`/games/${r.gameSlug}?tab=reviews`} className="text-accent hover:underline">{r.gameTitle}</Link>
                <span className="text-xs text-text-dim ml-2">{formatRelativeDate(r.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {r.reportCount > 0 && (
                  <Badge variant="warning" size="sm" className="gap-1 px-1.5"><Flag className="w-3 h-3" /> {r.reportCount}</Badge>
                )}
                <span className="text-sm font-bold text-text-primary">{r.score}/10</span>
              </div>
            </div>
            <p className="text-sm text-text-muted mb-3 whitespace-pre-wrap wrap-break-word">{r.body || <em>No written review</em>}</p>
            <div className="flex justify-end gap-2">
              {r.reportCount > 0 && (
                <button type="button" disabled={busy} onClick={() => run(() => dismissRatingReports(r.id), 'Reports dismissed')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-medium hover:bg-emerald-500/20">
                  <Check className="w-3 h-3" /> Keep
                </button>
              )}
              <button type="button" onClick={() => setToDelete(r.id)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-danger/10 text-danger text-xs font-medium hover:bg-danger/20">
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {data?.pagination && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <Button variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm text-text-muted">Page {page} / {data.pagination.totalPages}</span>
          <Button variant="ghost" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Delete Review">
        <p className="text-text-muted mb-6">Delete this rating and its review? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button variant="danger" loading={busy} onClick={() => toDelete && run(() => deleteAdminRating(toDelete), 'Review deleted')}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
