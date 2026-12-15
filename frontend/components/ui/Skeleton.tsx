import { Fragment } from 'react';
import { cn } from '@/lib/utils';
import hub from '@/components/games/hub/gamehub.module.css';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'card' | 'image' | 'avatar' | 'line';
}

export default function Skeleton({ className, variant = 'text', ...props }: SkeletonProps) {
  const base = 'shimmer rounded';
  const variants: Record<string, string> = {
    text: 'h-4 w-full',
    card: 'h-64 w-full rounded-xl',
    image: 'h-48 w-full rounded-lg',
    avatar: 'h-10 w-10 rounded-full',
    line: 'h-3 w-3/4',
  };
  return <div className={cn(base, variants[variant], className)} {...props} />;
}

export function PostCardSkeleton() {
  return (
    <div className="flex items-start sm:items-stretch py-4 sm:py-0 sm:h-[130px] overflow-hidden">
      <Skeleton className="relative w-[140px] min-w-[140px] aspect-video sm:aspect-auto sm:h-full sm:w-[231px] sm:min-w-[231px] overflow-hidden flex-shrink-0 rounded-none" />
      <div className="flex flex-col flex-1 pt-0 sm:pt-3 px-3.5 pb-3.5">
        <div className="mb-2 flex items-center gap-1.5 shrink-0">
          <Skeleton className="h-3 w-16 rounded-md" />
        </div>
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-full rounded-md" />
          <Skeleton className="h-6 w-3/4 rounded-md" />
        </div>
        <div className="mt-auto pt-4 flex items-center gap-1.5 shrink-0">
          <Skeleton className="h-3 w-24 rounded-md" />
        </div>
      </div>
    </div>
  );
}


export function PageHeaderSkeleton() {
  return (
    <div className="w-full max-w-[1280px] mx-auto px-0 md:px-6 xl:px-0 mt-0 md:mt-10 mb-6 md:mb-8 h-[120px] md:h-auto">
      <div className="w-full h-full bg-[#111111] px-6 md:px-8 py-0 md:py-10 flex flex-col justify-center items-center">
        <Skeleton className="h-[12px] w-16 mb-2 rounded" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <Skeleton className="h-[36px] md:h-[48px] w-3/4 max-w-md mx-auto mb-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <Skeleton className="hidden md:block h-[20px] w-2/3 max-w-sm mx-auto rounded-md" style={{ background: 'rgba(255,255,255,0.06)' }} />
      </div>
    </div>
  );
}

export function ContentTypeHeadingSkeleton() {
  return (
    <div className="w-full max-w-[1280px] mx-auto px-0 lg:mt-10 mb-6 md:mb-8 h-[100px] lg:h-auto">
      <div className="w-full h-full bg-[#111111] px-6 lg:px-8 py-0 lg:py-10 flex flex-col justify-center">
        <Skeleton className="h-[12px] w-16 mb-2 rounded" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <Skeleton className="h-[36px] md:h-[48px] w-48 rounded-lg" style={{ background: 'rgba(255,255,255,0.08)' }} />
      </div>
    </div>
  );
}

function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className={`h-4 ${c === 0 ? 'w-48' : 'w-24'}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function RowCardSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row w-full bg-transparent relative overflow-hidden pb-3 sm:pb-4 mb-6 sm:mb-8 border-b border-[var(--border)] h-auto sm:min-h-[135px] lg:min-h-[180px]">
      {/* Thumbnail */}
      <Skeleton 
        className="shrink-0 w-full sm:w-[240px] lg:w-[320px] aspect-[16/9]"
        style={{
          borderTopLeftRadius: '4px',
          borderBottomLeftRadius: '4px',
          borderTopRightRadius: '0px',
          borderBottomRightRadius: '30px',
        }}
      />
      
      {/* Content */}
      <div className="flex flex-col min-w-0 flex-1 p-4 sm:p-4 lg:py-3 lg:px-5 justify-start">
        <Skeleton className="h-4 w-32 mb-2 rounded-md" /> {/* Meta info */}
        <div className="space-y-2 mb-3 mt-1.5 sm:mt-2">
          <Skeleton className="h-6 sm:h-7 w-3/4 rounded-md" /> {/* Title Line 1 */}
          <Skeleton className="h-6 sm:h-7 w-1/2 rounded-md" /> {/* Title Line 2 */}
        </div>
        {/* Excerpt block instead of lines */}
        <div className="mt-1 lg:mt-1.5 mb-[8px]">
          <Skeleton className="h-14 sm:h-16 w-full rounded-md" /> 
        </div>
      </div>
    </div>
  );
}


export function SidebarPanelSkeleton({ title }: { title: string }) {
  return (
    <div className="hidden lg:flex w-full flex-col gap-4">
      {/* Header with accent lines */}
      <div className="flex items-center gap-3 mb-1">
        <div className="flex-1 h-[2px] bg-border" />
        <Skeleton className="h-5 w-32 rounded" />
        <div className="flex-1 h-[2px] bg-border" />
      </div>

      <Skeleton className="w-full h-[450px] rounded-xl" />
    </div>
  );
}

export function FilterBoxSkeleton() {
  return (
    <Skeleton className="w-full h-[60px] md:h-[300px] rounded-xl" />
  );
}


export function ReviewDetailSkeleton() {
  return (
    <article className="relative">
      {/* Hero — full-window image area with centred title, subtitle, actions and byline
          (mirrors components/review/ReviewHero.tsx) */}
      <section
        className="relative w-full overflow-hidden bg-[#0b0e13]"
        style={{ height: 'calc(100svh - var(--sticky-offset, 90px))', minHeight: 480 }}
      >
        <div className="absolute inset-0 shimmer opacity-40" />
        <div className="relative h-full flex flex-col items-center justify-center text-center px-5 pb-16 pt-10">
          <Skeleton className="h-3 w-16 mb-5" />
          <Skeleton className="h-9 sm:h-12 w-4/5 max-w-[760px] mb-3" />
          <Skeleton className="h-9 sm:h-12 w-3/5 max-w-[560px]" />
          <Skeleton className="h-5 w-4/5 max-w-[620px] mt-6" />
          <div className="flex gap-3 mt-7">
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
            <Skeleton className="h-9 w-32 rounded-full" />
          </div>
          <div className="flex items-center gap-3 mt-6">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-36 hidden sm:block" />
          </div>
        </div>
      </section>

      {/* Article — single centred column (mirrors the page: no sidebar) */}
      <div className="relative z-10 bg-[var(--bg)]">
        {/* 1132px outer column = 1100px of content + 16px padding each side: images use 1100px, text is held to 910px */}
        <div className="relative max-w-[1132px] mx-auto px-4 pt-8 pb-10">
          {/* Left action bar — 3 square icon buttons, placed outside the image frame, xl+ only */}
          <div
            className="hidden xl:flex flex-col absolute top-8 w-[44px]"
            style={{ left: -60 }}
          >
            <Skeleton className="h-[44px] w-[44px] rounded-none" />
            <Skeleton className="h-[44px] w-[44px] rounded-none" />
            <Skeleton className="h-[44px] w-[44px] rounded-none" />
          </div>

          {/* Article body — text at 910px, images at the full 1100px */}
          <div className="space-y-5">
            <div className="max-w-[910px] mx-auto space-y-5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[92%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
            <Skeleton className="w-full aspect-video rounded-none" />
            <div className="max-w-[910px] mx-auto space-y-5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[88%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-6 w-56 mt-4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[95%]" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[80%]" />
            </div>
          </div>

          {/* Everything after the body stays in the 910px reading column */}
          <div className="max-w-[910px] mx-auto">

          {/* Game card (mirrors components/review/ReviewInfoCard.tsx): cover panel with the hexagon
              score, title and user stars on the left; divided sections on the right */}
          <div className="my-6 grid md:grid-cols-[340px_1fr] overflow-hidden border border-border bg-bg-surface">
            {/* Same layout on every size: info laid over the cover; 2:3 on phones, taller panel from md up */}
            <div className="relative aspect-[3/4] md:aspect-auto md:min-h-[400px]">
              <Skeleton className="absolute inset-0 rounded-none" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3.5 px-5 pb-5">
                <div className="flex items-center gap-3.5">
                  <Skeleton
                    className="shrink-0"
                    style={{
                      width: 58, height: 67, borderRadius: 0,
                      clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
                    }}
                  />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-4 w-36" />
                  </div>
                </div>
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-9 w-full rounded-lg" />
              </div>
            </div>
            <div className="flex min-w-0 flex-col divide-y divide-border">
              <div className="px-6 py-5">
                <Skeleton className="mb-3 h-3 w-16" />
                <div className="flex gap-2.5">
                  <Skeleton className="h-8 w-28 rounded-full" />
                  <Skeleton className="h-8 w-32 rounded-full" />
                </div>
              </div>
              <div className="px-6 py-5">
                <Skeleton className="mb-3 h-3 w-20" />
                <div className="flex gap-2.5">
                  <Skeleton className="h-10 w-24 rounded-lg" />
                  <Skeleton className="h-10 w-32 rounded-lg" />
                  <Skeleton className="h-10 w-24 rounded-lg" />
                </div>
              </div>
              <div className="px-6 py-5">
                <Skeleton className="mb-3 h-3 w-16" />
                <div className="flex items-center gap-4">
                  <Skeleton className="h-14 w-14 rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-24" />
                    <Skeleton className="h-4 w-44" />
                  </div>
                </div>
              </div>
              <div className="px-6 py-5">
                <Skeleton className="mb-3 h-3 w-16" />
                <div className="grid grid-cols-2 gap-x-5 gap-y-4 sm:gap-x-8">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-5 w-40" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-auto px-6 py-5">
                <Skeleton className="mb-3 h-3 w-14" />
                <div className="flex gap-2.5">
                  <Skeleton className="h-11 w-28 rounded-lg" />
                  <Skeleton className="h-11 w-32 rounded-lg" />
                  <Skeleton className="h-11 w-28 rounded-lg" />
                </div>
              </div>
            </div>
          </div>

          {/* The Verdict */}
          <div className="my-8 px-6 py-6 md:px-10 md:py-8 bg-bg-surface">
            <Skeleton className="h-6 w-40 mb-5" />
            <Skeleton className="h-4 w-full mb-3" />
            <Skeleton className="h-4 w-[90%] mb-3" />
            <Skeleton className="h-4 w-3/4" />
          </div>

          {/* Bottom action bar */}
          <div className="flex flex-row flex-wrap items-center justify-between gap-4 mt-10">
            <div className="flex gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-9 rounded-full" />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-24 rounded-full" />
              <Skeleton className="h-9 w-9 rounded-full" />
              <Skeleton className="h-9 w-9 rounded-full" />
            </div>
          </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function DetailSkeleton() {
  return (
    <article className="max-w-[1280px] mx-auto px-4 lg:px-0 pt-0 pb-6 md:py-6 relative">
      {/* Full-width featured image */}
      <div className="w-full">
        <Skeleton className="w-full aspect-video rounded-none border-0" />
      </div>

      <div className="max-w-[945.6px] lg:pl-[68px] relative">
        {/* Sticky left action bar — 3 square icon buttons */}
        <div className="hidden lg:flex flex-col absolute left-0 top-0 bottom-[1000px] w-[44px] pt-4">
          <div className="sticky top-24 flex flex-col items-center">
            <Skeleton className="h-[44px] w-[44px] rounded-none" />
            <Skeleton className="h-[44px] w-[44px] rounded-none" />
            <Skeleton className="h-[44px] w-[44px] rounded-none" />
          </div>
        </div>

        <div className="flex flex-col xl:flex-row gap-8 xl:gap-12">
          <div className="flex-1 min-w-0">
            <div
              className="flex flex-col lg:flex-row gap-8"
              style={{ width: 'calc(100% + max(0px, min(100vw, 1280px) - 945.6px))' }}
            >
              {/* Main column — matches lg:w-[849.6px] lg:border-r-2 */}
              <div className="w-full lg:w-[849.6px] lg:shrink-0 lg:border-r-2 lg:border-border lg:pr-8">

                {/* Breadcrumb + Title */}
                <div className="mt-1 md:mt-2 mb-3 md:mb-6">
                  <div className="mb-2">
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-8 md:h-10 w-4/5 mb-1" />
                  <Skeleton className="h-8 md:h-10 w-3/5 mb-3" />
                </div>

                {/* Byline */}
                <div className="mb-4 md:mb-6">
                  <div className="flex items-center gap-3 flex-wrap">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-20 hidden md:block" />
                    <Skeleton className="h-4 w-16 hidden md:block" />
                  </div>
                </div>

                {/* Article body — realistic paragraph lines */}
                <div className="space-y-5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[94%]" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-full" />
                  {/* Inline image */}
                  <Skeleton className="w-full aspect-video rounded-none" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[88%]" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  {/* H2 */}
                  <Skeleton className="h-6 w-52 mt-4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[96%]" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[82%]" />
                  {/* Second image */}
                  <Skeleton className="w-full aspect-video rounded-none" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-[91%]" />
                </div>

                {/* Bottom action bar */}
                <div className="flex flex-row flex-wrap items-center justify-between gap-4 mt-10">
                  <div className="flex gap-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-9 w-9 rounded-full" />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-24 rounded-full" />
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <Skeleton className="h-9 w-9 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Right Sidebar */}
              <aside className="w-full lg:flex-1 flex-col hidden lg:flex">
                <div className="sticky top-24 w-full">
                  <Skeleton className="w-full h-[250px] rounded-none" />
                </div>
                <div className="mt-6 space-y-3">
                  <Skeleton className="h-5 w-36 mb-4" />
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex gap-3 items-center">
                      <Skeleton className="h-16 w-24 rounded-none shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function AdminListSkeleton() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="flex gap-2 overflow-x-auto mb-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-8 w-20 rounded-lg shrink-0" />
        ))}
      </div>
      <div className="rounded-xl border border-border p-4">
        <TableSkeleton rows={6} cols={5} />
      </div>
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header & Quick Actions */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-2">
          <Skeleton className="h-9 w-44" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </div>

      {/* Primary Metrics Bento Grid — 4 cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-2xl p-6 bg-bg-surface/50 border border-white/5 space-y-4">
            <div className="flex justify-between items-start mb-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-10 rounded-xl" />
            </div>
            <Skeleton className="h-10 w-20" />
          </div>
        ))}
      </div>

      {/* Row 1: Traffic Chart (2/3) + Top Contributors (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Traffic Overview */}
        <div className="rounded-2xl p-6 lg:col-span-2 bg-bg-surface/50 border border-white/5 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div className="space-y-2">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-4 w-52" />
            </div>
            <div className="hidden sm:flex gap-4">
              <div className="flex flex-col items-end space-y-1">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-6 w-14" />
              </div>
              <div className="flex flex-col items-end space-y-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-10" />
              </div>
            </div>
          </div>
          {/* Matches: flex-1 flex flex-col justify-end min-h-[200px] */}
          <div className="flex-1 flex flex-col justify-end min-h-[200px]">
            <Skeleton className="w-full h-[180px] rounded-xl" />
          </div>
        </div>

        {/* Top Contributors */}
        <div className="rounded-2xl p-6 bg-bg-surface/50 border border-white/5 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-6 w-36" />
          </div>
          <div className="flex-1 space-y-4 min-h-[200px]">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-bg-elevated/30 border border-white/5">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full flex-shrink-0" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-12" />
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <Skeleton className="h-5 w-8" />
                  <Skeleton className="h-3 w-10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Recent Activity (2/3) + Right column stack (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="rounded-2xl p-6 lg:col-span-2 bg-bg-surface/50 border border-white/5">
          <div className="flex items-center gap-2 mb-6">
            <Skeleton className="h-5 w-5 rounded" />
            <Skeleton className="h-6 w-36" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Latest Posts */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Skeleton className="h-3 w-3 rounded" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-bg-elevated/20 border border-white/5 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <div className="flex justify-between">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Latest Comments */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Skeleton className="h-3 w-3 rounded" />
                <Skeleton className="h-3 w-28" />
              </div>
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-bg-elevated/20 border border-white/5 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                    <div className="flex justify-between">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-3 w-14" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Content Distribution + Top Affiliate Stores + System Health */}
        <div className="space-y-6 flex flex-col">
          {/* Content Distribution */}
          <div className="rounded-2xl p-6 bg-bg-surface/50 border border-white/5">
            <div className="flex items-center gap-2 mb-4">
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-5 w-40" />
            </div>
            <div className="space-y-4">
              <Skeleton className="w-full h-2 rounded-full" />
              <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-1.5 h-1.5 rounded-full" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                    <Skeleton className="h-3 w-6" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Affiliate Stores */}
          <div className="rounded-2xl p-6 bg-bg-surface/50 border border-white/5 flex-1">
            <div className="flex items-center gap-2 mb-6">
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-bg-elevated/20 border border-white/5">
                  <div className="flex items-center gap-2">
                    <Skeleton className="w-2 h-2 rounded-full" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>

          {/* System Health */}
          <div className="rounded-2xl p-6 bg-bg-surface/50 border border-white/5">
            <div className="flex items-center gap-2 mb-4">
              <Skeleton className="h-5 w-5 rounded" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="p-3 rounded-xl bg-bg-elevated/20 border border-white/5 space-y-1.5">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-12" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export function AdminSimpleFormSkeleton() {
  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-10">
      <div className="flex items-center gap-4 mb-2">
        <Skeleton className="h-8 w-8 rounded-lg" />
        <Skeleton className="h-7 w-48" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border p-5 space-y-4">
          <Skeleton className="h-5 w-32" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      ))}
      <Skeleton className="h-10 w-32 rounded-lg" />
    </div>
  );
}

const GAME_HUB_TAB_COUNT = 7; // Overview, Reviews, Articles, Media, DLC & Editions, Prices, Similar

/** Mirrors GameRatingBox.tsx: three score tiles (ring + label + verdict + meta), then the
    quick-rate row (label, 10 stars, full-width button). Sized so the box does not jump on load. */
function GameRatingBoxSkeleton() {
  return (
    <div
      className="bg-[#183973] w-full max-w-[420px] mx-auto md:mx-0 md:w-[420px] shadow-sm"
      aria-hidden
    >
      {/* Score tiles */}
      <div className="grid grid-cols-3 gap-2 px-3 py-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 px-1">
            <div className="shimmer rounded-full" style={{ width: 64, height: 64 }} />
            <div className="shimmer rounded mt-0.5" style={{ width: 64, height: 12 }} />
            <div className="shimmer rounded" style={{ width: 84, height: 18 }} />
            <div className="shimmer rounded" style={{ width: 60, height: 14 }} />
          </div>
        ))}
      </div>

      {/* Quick-rate row */}
      <div className="px-5 py-3.5 border-t border-white/15 bg-[#1f4587] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="shimmer rounded" style={{ width: 100, height: 14 }} />
          <div className="shimmer rounded" style={{ width: 70, height: 14 }} />
        </div>
        <div className="flex gap-0.5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="p-0.5">
              <div className="shimmer rounded-sm" style={{ width: 22, height: 22 }} />
            </div>
          ))}
        </div>
        <div className="shimmer mt-1 w-full" style={{ height: 44 }} />
      </div>
    </div>
  );
}

/** Mirrors GameHero.tsx's structure/classes so the loading state doesn't jump on hydration */
function GameHeroSkeleton() {
  return (
    <section className="relative w-full flex flex-col">
      {/* Backdrop Image — desktop only */}
      <div className="relative w-full md:h-[440px] xl:h-[500px] overflow-hidden hidden md:block">
        <div className="absolute inset-0 shimmer" />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Blue Info Bar */}
      <div className="w-full bg-[#2453A4] relative z-10">
        {/* MOBILE layout */}
        <div className="md:hidden pt-6 pb-6 flex flex-col">
          <div className="flex justify-center px-6">
            <div className="w-[300px] bg-[#1c3e8a] p-2 border-2 border-white/40 shadow-xl">
              <div className="w-full aspect-[2/3] shimmer" />
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-3 w-[300px] mx-auto">
            <div className="shimmer rounded h-[37.5px] w-4/5 mx-auto" />
            <div className="flex flex-col items-center gap-3 w-full">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex flex-col items-center gap-0.5 w-full">
                  <div className="shimmer rounded h-[18px] w-20" />
                  <div className="shimmer rounded h-6 w-3/4" />
                </div>
              ))}
            </div>
          </div>
          {/* Rating box — full width, outside the 300px column (same as the real hero) */}
          <div className="mt-6 px-4 w-full max-w-[560px] mx-auto">
            <GameRatingBoxSkeleton />
          </div>
        </div>

        {/* DESKTOP layout — on xl+ the cover and rating box float above the bar */}
        <div className="max-w-[1280px] mx-auto pr-4 lg:pr-8 relative min-h-[140px] hidden md:flex md:flex-col md:items-start xl:flex-row xl:items-center xl:min-h-[240px] justify-between pb-4 pt-4 pl-4 md:pl-[280px] lg:pl-[300px]">
          {/* Absolute Cover Art */}
          <div className="absolute bottom-[-50px] left-4 lg:left-8 w-[260px] bg-[#2453A4] p-3 pb-[50px] z-20">
            <div className="w-full aspect-[2/3] relative border-4 border-white shimmer" />
          </div>

          {/* Left Metadata */}
          <div className="flex flex-col gap-2 z-10 py-4 flex-1 min-w-0 w-full xl:w-auto pr-4 md:pr-8 xl:pr-[460px]">
            <div className="shimmer rounded" style={{ height: 44, width: '60%' }} />
            <div className="flex flex-col gap-2">
              <div className="shimmer rounded" style={{ height: 24, width: '70%' }} />
              <div className="shimmer rounded" style={{ height: 24, width: '80%' }} />
              <div className="shimmer rounded" style={{ height: 24, width: '60%' }} />
            </div>
          </div>

          {/* Right Ratings — floats above the bar on xl+ */}
          <div className="relative z-10 mt-2 xl:mt-0 xl:absolute xl:right-8 xl:bottom-4">
            <GameRatingBoxSkeleton />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Mirrors GameHubTabs.tsx's sticky tab bar */
function GameHubTabBarSkeleton() {
  return (
    <nav className="w-full bg-[#2453A4] sticky z-30 shadow-lg" style={{ top: 'var(--sticky-offset, 90px)' }} aria-hidden>
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 h-[50px] flex overflow-hidden whitespace-nowrap">
        {Array.from({ length: GAME_HUB_TAB_COUNT }).map((_, i) => (
          <div key={i} className="flex items-center px-4 md:px-5 h-full border-b-4 border-transparent shrink-0">
            <div className="shimmer rounded" style={{ height: 12, width: 60 }} />
          </div>
        ))}
      </div>
    </nav>
  );
}

/** Mirrors OverviewTab.tsx's two-column layout (Synopsis/Details/Release-info
    in the main column, Links/Release Dates/Ratings in the sidebar) */
function OverviewTabSkeleton() {
  return (
    <div className={hub.tabContent}>
      <div className={hub.overviewLayout}>
        <div className={hub.mainCol}>
          <div className={`${hub.contentCard} ${hub.orderSynopsis}`}>
            <div className="shimmer rounded" style={{ height: 20, width: 120, marginBottom: 16 }} />
            <div className="shimmer rounded" style={{ height: 14, width: '100%', marginBottom: 8 }} />
            <div className="shimmer rounded" style={{ height: 14, width: '95%', marginBottom: 8 }} />
            <div className="shimmer rounded" style={{ height: 14, width: '80%' }} />
          </div>

          <div className={hub.orderDetails}>
            <div className={hub.contentCard}>
              <div className="shimmer rounded" style={{ height: 20, width: 90, marginBottom: 16 }} />
              <div className={hub.detailsColumns}>
                {Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className={hub.detailsColumnItem}>
                    <div className="shimmer rounded" style={{ height: 10, width: 70, marginBottom: 6 }} />
                    <div className="shimmer rounded" style={{ height: 14, width: '90%' }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={hub.orderRest2}>
            <div className={hub.contentCard}>
              <div className="shimmer rounded" style={{ height: 20, width: 150, marginBottom: 16 }} />
              <div className="shimmer rounded" style={{ height: 14, width: '100%', marginBottom: 8 }} />
              <div className="shimmer rounded" style={{ height: 14, width: '100%' }} />
            </div>
          </div>
        </div>

        <aside className={hub.asideCol}>
          <div className={hub.orderLinks}>
            <div className="widget">
              <div className="shimmer rounded" style={{ height: 18, width: 70, marginBottom: 16 }} />
              <div className={hub.linkIconGrid}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="shimmer" style={{ aspectRatio: '1 / 1', borderRadius: 10 }} />
                ))}
              </div>
            </div>
          </div>

          <div className={hub.orderReleaseDates}>
            <div className="widget">
              <div className="shimmer rounded" style={{ height: 18, width: 110, marginBottom: 16 }} />
              <div className="shimmer rounded" style={{ height: 14, width: '100%', marginBottom: 10 }} />
              <div className="shimmer rounded" style={{ height: 14, width: '100%', marginBottom: 10 }} />
              <div className="shimmer rounded" style={{ height: 14, width: '100%' }} />
            </div>
          </div>

          <div className={`widget ${hub.orderRatings}`}>
            <div className="shimmer rounded" style={{ height: 18, width: 70, marginBottom: 16 }} />
            <div className={hub.detailsGrid} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div className="shimmer rounded" style={{ height: 28, width: '60%', margin: '0 auto 6px' }} />
                  <div className="shimmer rounded" style={{ height: 10, width: '70%', margin: '0 auto' }} />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function GameDetailSkeleton() {
  return (
    <div>
      <GameHeroSkeleton />
      <GameHubTabBarSkeleton />
      <OverviewTabSkeleton />
    </div>
  );
}
