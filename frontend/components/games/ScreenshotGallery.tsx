'use client';

import useSWR from 'swr';
import { useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { fetchGameScreenshots, submitGameScreenshot } from '@/lib/api';
import type { UserScreenshot } from '@/types';
import {
  Camera, Loader2, Upload, X, ZoomIn, Plus,
  CheckCircle2, AlertCircle,
} from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import ImageLightbox from '@/components/ui/ImageLightbox';

const VISIBLE_SLOTS = 6;


const MAX_FILES = 10;

interface FileEntry {
  file: File;
  preview: string;
  caption: string;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMsg?: string;
}

export function SubmitForm({ slug, onSubmitted }: { slug: string; onSubmitted: () => void }) {
  const { addToast } = useUIStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);

  const addFiles = (files: File[]) => {
    const images = files.filter(f => f.type.startsWith('image/'));
    if (images.length < files.length) {
      addToast({ type: 'error', message: 'Some files were skipped — only images are allowed' });
    }
    if (entries.length + images.length > MAX_FILES) {
      addToast({ type: 'error', message: `Max ${MAX_FILES} images at a time` });
    }
    const allowed = images.slice(0, MAX_FILES - entries.length);
    if (!allowed.length) return;
    const newEntries: FileEntry[] = allowed.map(f => ({
      file: f,
      preview: URL.createObjectURL(f),
      caption: '',
      status: 'pending',
    }));
    setEntries(prev => [...prev, ...newEntries]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  const removeEntry = (index: number) => {
    setEntries(prev => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const updateCaption = (index: number, value: string) => {
    setEntries(prev => prev.map((e, i) => i === index ? { ...e, caption: value } : e));
  };

  const handleSubmit = async () => {
    if (!entries.length || submitting) return;
    setSubmitting(true);
    const total = entries.length;
    setUploadProgress({ done: 0, total });
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      setEntries(prev => prev.map((e, idx) => idx === i ? { ...e, status: 'uploading' } : e));
      try {
        const res = await submitGameScreenshot(slug, entry.file, entry.caption.trim() || undefined);
        if (res.success) {
          successCount++;
          setEntries(prev => prev.map((e, idx) => idx === i ? { ...e, status: 'done' } : e));
        } else {
          failCount++;
          setEntries(prev => prev.map((e, idx) => idx === i ? { ...e, status: 'error', errorMsg: res.error || 'Upload failed' } : e));
        }
      } catch {
        failCount++;
        setEntries(prev => prev.map((e, idx) => idx === i ? { ...e, status: 'error', errorMsg: 'Network error' } : e));
      }
      setUploadProgress({ done: i + 1, total });
    }

    setSubmitting(false);

    if (successCount > 0) {
      addToast({
        type: 'success',
        message: failCount > 0
          ? `${successCount} screenshot${successCount > 1 ? 's' : ''} submitted, ${failCount} failed`
          : `${successCount} screenshot${successCount > 1 ? 's' : ''} submitted for review`,
      });
      // Remove successfully uploaded entries after a short delay
      setTimeout(() => {
        setEntries(prev => prev.filter(e => e.status !== 'done'));
        setUploadProgress(null);
        onSubmitted();
      }, 1200);
    } else {
      addToast({ type: 'error', message: 'All uploads failed. Please try again.' });
      setUploadProgress(null);
    }
  };

  const hasPending = entries.some(e => e.status === 'pending');

  return (
    <div className="p-4 bg-bg-surface border border-accent/30 rounded-xl">
      <h3 className="text-sm font-bold text-text-primary mb-3 flex items-center gap-2">
        <Camera className="w-4 h-4 text-accent" />
        Submit a screenshot
        <span className="ml-auto text-xs font-normal text-text-muted">
          {entries.length}/{MAX_FILES} images
        </span>
      </h3>

      {/* Drop Zone — always visible if below limit */}
      {entries.length < MAX_FILES && (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          className={`w-full mb-3 flex flex-col items-center justify-center gap-2 py-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
            isDragging
              ? 'border-accent text-accent bg-accent/5'
              : 'border-border text-text-muted hover:border-accent/50 hover:text-accent'
          }`}
        >
          <Upload className="w-6 h-6" />
          <span className="text-sm font-medium">
            {entries.length === 0
              ? 'Drag & drop images, or click to choose'
              : 'Add more images'}
          </span>
          <span className="text-xs text-text-muted">Up to {MAX_FILES} images at once</span>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileInput}
      />

      {/* Preview grid */}
      {entries.length > 0 && (
        <div className="flex flex-col gap-3 mb-3">
          {entries.map((entry, i) => (
            <div
              key={entry.preview}
              className={`flex gap-3 p-2 rounded-lg border transition-colors ${
                entry.status === 'done' ? 'border-green-500/40 bg-green-500/5' :
                entry.status === 'error' ? 'border-red-500/40 bg-red-500/5' :
                entry.status === 'uploading' ? 'border-accent/40 bg-accent/5' :
                'border-border bg-bg-primary'
              }`}
            >
              {/* Thumbnail */}
              <div className="relative shrink-0 w-24 h-16 rounded-md overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={entry.preview} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                {/* Status overlay */}
                {entry.status === 'uploading' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}
                {entry.status === 'done' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-green-500/40">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                )}
                {entry.status === 'error' && (
                  <div className="absolute inset-0 flex items-center justify-center bg-red-500/40">
                    <AlertCircle className="w-5 h-5 text-white" />
                  </div>
                )}
              </div>

              {/* Caption + info */}
              <div className="flex-1 min-w-0 flex flex-col gap-1.5 justify-center">
                <p className="text-xs text-text-muted truncate">{entry.file.name}</p>
                {entry.status === 'error' && (
                  <p className="text-xs text-red-400">{entry.errorMsg}</p>
                )}
                {entry.status !== 'done' && entry.status !== 'error' && (
                  <input
                    value={entry.caption}
                    onChange={(e) => updateCaption(i, e.target.value)}
                    maxLength={300}
                    placeholder="Caption (optional)"
                    disabled={entry.status === 'uploading'}
                    className="w-full px-2 py-1 bg-bg-primary border border-border rounded text-xs text-text-primary outline-none focus:border-accent placeholder:text-text-muted disabled:opacity-50"
                  />
                )}
                {entry.status === 'done' && (
                  <p className="text-xs text-green-400 font-medium">Submitted for review ✓</p>
                )}
              </div>

              {/* Remove button */}
              {entry.status !== 'uploading' && entry.status !== 'done' && (
                <button
                  onClick={() => removeEntry(i)}
                  className="shrink-0 self-start p-1 rounded-full text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-text-muted">
          {uploadProgress
            ? `Uploading ${uploadProgress.done} of ${uploadProgress.total}…`
            : 'Submissions are reviewed by moderators before appearing publicly.'}
        </span>
        <button
          onClick={handleSubmit}
          disabled={submitting || !hasPending}
          className="shrink-0 px-4 py-2 bg-accent text-white rounded-lg text-sm font-semibold disabled:opacity-50 hover:bg-[#00A5E0]/90 transition-colors flex items-center gap-2"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {entries.length > 1 ? `Submit ${entries.filter(e => e.status === 'pending').length} screenshot${entries.filter(e => e.status === 'pending').length !== 1 ? 's' : ''}` : 'Submit'}
        </button>
      </div>
    </div>
  );
}

/* -- Single mosaic cell (image + hover zoom + sliding caption) ------ */
function MosaicCell({
  screenshot,
  style,
  overlay,
  onClick,
  cellRef,
}: {
  screenshot: UserScreenshot;
  style?: React.CSSProperties;
  overlay?: React.ReactNode;
  onClick: () => void;
  cellRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={cellRef}
      onClick={onClick}
      style={{ borderRadius: 0, ...style }}
      className="group relative overflow-hidden cursor-pointer bg-bg-surface"
    >
      <Image
        src={screenshot.imageUrl}
        alt={screenshot.caption || 'Community screenshot'}
        fill
        unoptimized
        className="object-cover transition-all duration-300 ease-out group-hover:scale-105 group-hover:brightness-[0.68]"
        sizes="(max-width: 640px) 50vw, 33vw"
      />

      {/* Hover zoom icon */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-9 h-9 rounded-full flex items-center justify-center bg-black/52 border border-white/22 opacity-0 scale-[0.88] transition-all duration-300 group-hover:opacity-100 group-hover:scale-100">
          <ZoomIn className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Sliding caption bar */}
      {(screenshot.caption || screenshot.User) && (
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 px-2.5 py-2 bg-linear-to-t from-black/85 to-transparent">
          {screenshot.caption && <p className="text-xs text-white line-clamp-1">{screenshot.caption}</p>}
          {screenshot.User && <p className="text-[10px] text-white/70 mt-0.5">by {screenshot.User.displayName}</p>}
        </div>
      )}

      {overlay}
    </div>
  );
}

/* -- Mosaic grid: 1 large + 2 stacked + 3 across the bottom ---------- */
function MosaicGrid({ screenshots, onOpen }: { screenshots: UserScreenshot[]; onOpen: (index: number) => void }) {
  const visible = screenshots.slice(0, VISIBLE_SLOTS);
  const extra = screenshots.length > VISIBLE_SLOTS ? screenshots.length - VISIBLE_SLOTS : 0;

  return (
    <div className="flex flex-col" style={{ gap: '3px' }}>
      {/* Top: 1 large (left, spans 2 rows) + 2 stacked (right) */}
      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: '3px' }}>
        {visible[0] && (
          <MosaicCell
            screenshot={visible[0]}
            style={{ gridColumn: 1, gridRow: '1 / span 2', aspectRatio: '16 / 9' }}
            onClick={() => onOpen(0)}
          />
        )}
        {visible[1] && (
          <MosaicCell
            screenshot={visible[1]}
            style={{ gridColumn: 2, gridRow: 1 }}
            onClick={() => onOpen(1)}
          />
        )}
        {visible[2] && (
          <MosaicCell
            screenshot={visible[2]}
            style={{ gridColumn: 2, gridRow: 2 }}
            onClick={() => onOpen(2)}
          />
        )}
      </div>

      {/* Bottom: 3 across */}
      {visible.length > 3 && (
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '3px', marginTop: '3px' }}>
          {visible.slice(3, 6).map((s, i) => {
            const slotIndex = i + 3;
            const isLastSlot = slotIndex === VISIBLE_SLOTS - 1;
            return (
              <MosaicCell
                key={s.id}
                screenshot={s}
                style={{ aspectRatio: '16 / 9' }}
                onClick={() => onOpen(slotIndex)}
                overlay={isLastSlot && extra > 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/60 text-white font-bold text-base sm:text-lg">
                    <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>{extra} view all</span>
                  </div>
                ) : undefined}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/* The full-screen viewer now lives in components/ui/ImageLightbox so article galleries can share it. */
export const Lightbox = ImageLightbox;

export default function ScreenshotGallery({ slug }: { slug: string }) {
  const { data: session } = useSession();
  const viewerId = session?.user?.id;
  const [showForm, setShowForm] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { data, mutate, isLoading } = useSWR(
    `game-screenshots-${slug}`,
    () => fetchGameScreenshots(slug).then((r) => r.data)
  );

  const screenshots: UserScreenshot[] = data ?? [];

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  return (
    <div className="mt-10 pt-8 border-t border-gray-200 dark:border-gray-800/50">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="text-xl font-black text-text-strong flex items-center gap-3">
          <span className="w-1.5 h-6 bg-accent rounded-full" />
          Community Screenshots
          {screenshots.length > 0 && (
            <span className="text-sm font-normal text-text-muted">({screenshots.length})</span>
          )}
        </h2>
        {viewerId && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="px-4 py-2 bg-bg-surface border border-border rounded-lg text-sm font-semibold text-text-primary hover:border-accent/50 hover:text-accent transition-colors flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            {showForm ? 'Cancel' : 'Submit a screenshot'}
          </button>
        )}
      </div>

      {!viewerId && (
        <p className="text-sm text-text-muted mb-6 p-4 bg-bg-surface border border-border rounded-xl">
          <a href="/login" className="text-accent underline">Sign in</a> to submit your own screenshots.
        </p>
      )}

      {showForm && viewerId && (
        <div className="mb-6">
          <SubmitForm slug={slug} onSubmitted={() => { setShowForm(false); mutate(); }} />
        </div>
      )}

      {isLoading ? (
        <div className="py-8 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : screenshots.length > 0 ? (
        <>
          <MosaicGrid screenshots={screenshots} onOpen={openLightbox} />
          {lightboxIndex !== null && (
            <Lightbox
              screenshots={screenshots}
              index={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
              onNavigate={setLightboxIndex}
            />
          )}
        </>
      ) : (
        <p className="text-sm text-text-muted text-center py-8">
          No community screenshots yet. Be the first to share one!
        </p>
      )}
    </div>
  );
}
