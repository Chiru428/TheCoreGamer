'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import EmptyState from '@/components/ui/empty/EmptyState';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    // Auto-reload on stale deployment chunk errors (happens after a new deploy
    // when the browser has cached old HTML referencing old JS chunk hashes).
    const isChunkError =
      error.name === 'ChunkLoadError' ||
      error.message?.includes('Loading chunk') ||
      error.message?.includes('Failed to fetch dynamically imported module') ||
      error.message?.includes('Importing a module script failed');

    if (isChunkError) {
      window.location.reload();
      return;
    }

    // Report to Sentry if available
    if (typeof window !== 'undefined' && (window as unknown as Record<string, unknown>).Sentry) {
      (window as unknown as { Sentry: { captureException: (e: Error) => void } }).Sentry.captureException(error);
    }
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-bg-primary">
      <EmptyState
        bare
        as="h1"
        scene="error"
        title="Something went wrong"
        description="An unexpected error occurred. Our team has been notified and is working on a fix."
        action={
          <>
            <button type="button" onClick={reset} className="btn-primary min-h-11 cursor-pointer">
              <RefreshCw className="w-4 h-4" /> Try Again
            </button>
            <Link href="/" className="btn-ghost min-h-11 text-sm font-bold">Go Home</Link>
          </>
        }
      />
    </div>
  );
}
