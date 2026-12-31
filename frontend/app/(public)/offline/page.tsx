'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import EmptyState from '@/components/ui/empty/EmptyState';

const ARTICLE_PATH_RE = /^\/(articles|reviews|mod-guides)\/[^/]+$/;

interface CachedArticle {
  url: string;
  path: string;
}

export default function OfflinePage() {
  const [cachedArticles, setCachedArticles] = useState<CachedArticle[]>([]);

  useEffect(() => {
    if (typeof caches === 'undefined') return;
    let cancelled = false;

    caches.open('tcg-v2').then(async (cache) => {
      const requests = await cache.keys();
      const articles = requests
        .map((req) => new URL(req.url))
        .filter((url) => ARTICLE_PATH_RE.test(url.pathname))
        .map((url) => ({ url: url.href, path: url.pathname }));
      if (!cancelled) setCachedArticles(articles);
    }).catch(() => {});

    return () => { cancelled = true; };
  }, []);

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <EmptyState
        bare
        as="h1"
        scene="offline"
        title="You're offline"
        description="Check your internet connection and try again."
        action={
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
        }
      />

      {cachedArticles.length > 0 && (
        <div className="mt-12 text-left">
          <h2 className="text-sm font-semibold text-text-dim uppercase tracking-wide mb-3">
            Available offline
          </h2>
          <ul className="space-y-2">
            {cachedArticles.map((article) => (
              <li key={article.url}>
                <Link
                  href={article.path}
                  className="block px-4 py-3 rounded-lg bg-bg-surface border border-border text-sm text-text-primary hover:bg-bg-elevated transition-colors truncate"
                >
                  {article.path}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
