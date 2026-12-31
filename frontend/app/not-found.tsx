'use client';

import Link from 'next/link';
import EmptyState from '@/components/ui/empty/EmptyState';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center bg-bg-primary">
      <div className="relative">
        {/* Sits behind the drawing, clear of the text */}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1/2 top-[116px] -translate-x-1/2 -translate-y-1/2 text-[clamp(11rem,42vw,22rem)] font-black leading-none text-text-primary opacity-[0.07]"
        >
          404
        </span>
        <EmptyState
          className="relative"
          bare
          as="h1"
          scene="notFound"
          title="Page Not Found"
          description="The page you're looking for doesn't exist or has been moved. Maybe try exploring our latest content?"
          action={
            <>
              <Link href="/" className="btn-primary min-h-11">Go Home</Link>
              <Link href="/games" className="btn-ghost min-h-11 text-sm font-bold">Browse Games</Link>
            </>
          }
        />
      </div>
    </div>
  );
}
