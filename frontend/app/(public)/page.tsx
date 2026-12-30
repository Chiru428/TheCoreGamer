import { ADS_LIVE } from '@/lib/ads';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { fetchHomepage, fetchGames, throwIfBackendFailing } from '@/lib/api';
import { SITE_NAME, SITE_DESCRIPTION } from '@/lib/constants';
import type { Article } from '@/types';
import type { Metadata } from 'next';
import HeroSection from '@/components/blog/HeroSection';
import AdSlot from '@/components/monetization/AdSlot';

// Below-fold client components — dynamically imported so their JS is code-split
// into separate chunks and doesn't block the initial hero render.
const NewReleases              = dynamic(() => import('@/components/home/NewReleases'));
const HomeReviews              = dynamic(() => import('@/components/home/HomeReviews'));
const ReviewsGrid              = dynamic(() => import('@/components/home/ReviewsGrid'));
const HomeGuides               = dynamic(() => import('@/components/home/HomeGuides'));
const LatestNews               = dynamic(() => import('@/components/home/LatestNews'));
const CorePicks                = dynamic(() => import('@/components/home/CorePicks'));
const PollWidget               = dynamic(() => import('@/components/blog/PollWidget'));


// Ad slots always enabled on homepage
const adsEnabled = ADS_LIVE;

export const revalidate = 300; // ISR — regenerate homepage at most every 5 min; publishing revalidates '/' instantly via /api/revalidate

export const metadata: Metadata = {
 title: `${SITE_NAME} — Reviews, News & Guides`,
 description: SITE_DESCRIPTION,
};

async function getData() {
 const [data, newReleaseGamesRes] = await Promise.all([
  fetchHomepage(),
  fetchGames({ fields: 'card', sort: 'newest', limit: 6, maxReleaseDate: new Date().toISOString() }),
 ]);

 throwIfBackendFailing(data, 'homepage'); // keep the last cached homepage if the backend is down
 const featuredRaw = data.data?.featured ?? [];

 // Only use explicitly featured articles, and exclude any 'deal' articles
 const heroArticles: Article[] = featuredRaw
  .filter((a: Article) => a.contentType !== 'DEAL')
  .slice(0, 5);

 // Remove hero articles from every content feed to avoid duplication
 const heroIds = new Set(heroArticles.map((a: Article) => a.id));
 const dedup = (arr: Article[]) => arr.filter((a: Article) => !heroIds.has(a.id));

  const dealArticles = dedup(data.data?.deals ?? []);
  const popularArticles = data.data?.popular ?? [];
  const popularDeals = popularArticles.filter((a: Article) => a.contentType === 'DEAL');
  const breakingDeals = dealArticles.filter((a: Article) => a.isBreaking);

  // Build the 4 'Hot Deals' for the sidebar: breaking first, then popular, then latest
  const hotDeals = [...breakingDeals];
  for (const pd of popularDeals) {
    if (hotDeals.length >= 4) break;
    if (!hotDeals.find(d => d.id === pd.id)) hotDeals.push(pd);
  }
  for (const d of dealArticles) {
    if (hotDeals.length >= 4) break;
    if (!hotDeals.find(h => h.id === d.id)) hotDeals.push(d);
  }
  
  // Remove hotDeals from main deal articles so they aren't duplicated in the main view
  const hotDealIds = new Set(hotDeals.map(d => d.id));
  const mainDealArticles = dealArticles.filter(d => !hotDealIds.has(d.id));


  return {
   heroArticles,
   newsArticles: dedup(data.data?.news ?? []),
   reviewArticles: dedup(data.data?.reviews ?? []),
   guideArticles: dedup(data.data?.guides ?? []),
   dealArticles: mainDealArticles,
   hotDeals,
   listicleArticles: dedup(data.data?.listicles ?? []),
  popularArticles: data.data?.popular ?? [],
  homepagePoll2Id: data.data?.homepagePoll2Id ?? null,
  newReleaseGames: newReleaseGamesRes.data ?? [],
 };
}

/* -- Section header ------------------------------------------------ */
function SectionHead({ title, className }: { title: string; className?: string }) {
 return (
  <div className={`flex flex-col items-start ${className ?? 'mb-4'}`}>
   <div className="w-15 h-1.5 bg-linear-to-r from-[#ff4b4b] to-[#ff9033] mb-2" />
   <div className="section-title-bar font-bold text-(--text) uppercase">
    {title}
   </div>
  </div>
 );
}

function SeeMoreBtn({ href, label, className }: { href: string; label: string; className?: string }) {
 return (
  <div className={`mt-7 ${className ?? ''}`}>
   <Link
    href={href}
    className="flex justify-center w-full sm:w-auto sm:inline-flex items-center rounded-full px-8 font-bold tracking-wide text-black border border-[#00e5a0] bg-[#00e5a0] hover:bg-[#00c98a] hover:border-[#00c98a] hover:underline transition-colors duration-200"
    style={{ height: '33px', fontSize: '16px' }}
   >
    See more {label}
   </Link>
  </div>
 );
}

/* -- Sub-section header (e.g. "New Releases" / "Top Rated" under "Games") -- */

/* -- Row of game cover cards used under the Games section ------------- */


export default async function HomePage() {
 const { heroArticles, newsArticles, reviewArticles, guideArticles, dealArticles, hotDeals, listicleArticles, popularArticles, homepagePoll2Id, newReleaseGames } = await getData();

 // Top Stories skips what the hero and the Reviews section already show.
 const shownReviews = reviewArticles.slice(0, 5);
 const shownIds = new Set([...heroArticles, ...shownReviews].map((a: Article) => a.id));
 const topStories = popularArticles.filter((a: Article) => !shownIds.has(a.id));

 return (
  <div className="home-page-root" style={{ background: 'var(--bg)', fontFamily: '"acumin-pro", sans-serif', fontSize: '15px' }}>
   <style dangerouslySetInnerHTML={{ __html: `
    .home-page-root * {
     font-family: "acumin-pro", sans-serif !important;
    }
    .home-page-root .widget-title,
    .home-page-root .so-title,
    .home-page-root .btn-primary,
    .home-page-root .signup-btn,
    .home-page-root .auth-submit-btn,
    .home-page-root .post-card-title,
    .home-page-root .post-card-title *,
    .home-page-root .gibson-label {
     font-family: "Gibson", sans-serif !important;
    }

    /* Popular This Week list titles use Gibson (falls through to the
      .post-card-title Gibson rule above). */
    .home-page-root .gibson-title.post-card-title,
    .home-page-root .gibson-title.post-card-title * {
     font-family: "Gibson", sans-serif !important;
    }
    .home-page-root h2 {
     font-size: 16px !important;
     line-height: 1.4 !important;
    }
    @media (min-width: 768px) {
     .home-page-root h2 {
      font-size: 20px !important;
     }
    }
    .home-page-root .news-hero-title {
     font-size: 18px !important;
     line-height: 1.2 !important;
    }
    @media (min-width: 768px) {
     .home-page-root .news-hero-title {
      font-size: 26px !important;
     }
    }
    .home-page-root h2.hero-post-title {
     font-size: 22px !important;
    }
    @media (min-width: 768px) {
     .home-page-root h2.hero-post-title {
      font-size: 36px !important;
     }
    }
    .home-page-root h4, .home-page-root h5, .home-page-root h6 {
     font-size: 18px !important;
     line-height: 1.4 !important;
    }
    @media (max-width: 639px) {
     .home-page-root .deal-small-title {
      font-size: 15px !important;
     }
    }
    .home-page-root .deal-card-title {
     font-size: 16px !important;
    }
    @media (min-width: 768px) {
     .home-page-root .deal-card-title {
      font-size: 24px !important;
     }
    }
    .home-page-root .popular-title-acumin {
     font-size: 16px !important;
     line-height: 1.35 !important;
    }
    .home-page-root .section-title-bar {
     font-family: "Gibson", sans-serif !important;
     font-size: 28px !important;
     line-height: 1.2 !important;
     font-weight: 700 !important;
    }
    @media (min-width: 768px) {
     .home-page-root .section-title-bar {
      font-size: 32px !important;
     }
    }
    .home-page-root .section-title-bar::before {
     display: none !important;
    }
    .home-page-root .strategy-list-title {
     font-size: 14px !important;
    }
    @media (max-width: 640px) {
     .home-page-root .fy-card-title {
      font-size: 14px !important;
      line-height: 1.15 !important;
     }
    }
    .home-page-root h1 {
     /* Allow hero titles to be larger */
     font-size: clamp(20px, 4vw, 40px) !important;
     line-height: 1.1 !important;
    }
   `}} />

   {/* -- TOP AD SLOT (KOTAKU STYLE) -- */}
   {adsEnabled && (
   <div className="hidden sm:flex w-full justify-center border-b border-white/6" style={{ background: 'var(--bg2)' }}>
     <div className="w-full max-w-242.5 min-h-62.5 flex items-center justify-center py-5">
       <AdSlot slot="ADS-01" className="w-full" />
     </div>
   </div>
   )}



   {/* ── HERO ZONE — Elden Ring blurred backdrop ───────────────────────── */}
   {heroArticles.length > 0 ? (
    <HeroSection articles={heroArticles} popularArticles={topStories} />
   ) : (
    <section className="flex flex-col items-center justify-center text-center" style={{ height: '320px', background: `linear-gradient(135deg, var(--hero-bg1) 0%, var(--hero-bg2) 50%, var(--bg) 100%)` }}>
     <h1 style={{ fontSize: '40px', fontWeight: 700, color: 'var(--text-strong)', marginBottom: '8px' }}>Welcome to {SITE_NAME}</h1>
     <p style={{ fontSize: '14px', color: 'var(--muted)' }}>No articles yet. Check back soon!</p>
    </section>
   )}





   {/* MOBILE ONLY: ADS-01 placed below Hero section (which includes Popular This Week) */}
   {adsEnabled && (
   <div className="flex sm:hidden w-full bg-(--bg2) py-5 justify-center border-y border-(--border)">
     <div className="w-full min-h-62.5 flex items-center justify-center px-4">
       <AdSlot slot="ADS-01" className="w-full" />
     </div>
   </div>
   )}

   {/* -- PAGE BODY -------------------------------------------- */}
   <div className="w-full max-w-7xl mx-auto px-4 lg:px-0 pt-10 md:pt-14 pb-0">

    {/* TRENDING / NEWS */}
    {newsArticles.length > 0 && (
     <section className="mb-14 md:mb-20 last:mb-0">
      <SectionHead title="Latest News" />
      <LatestNews
       articles={newsArticles}
       actionButton={<SeeMoreBtn href="/news" label="News" className="mt-0!" />}
      />
     </section>
    )}

    {/* REVIEWS */}
    {reviewArticles.length > 0 && (
     <section className="mb-10 md:mb-14 last:mb-0">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-4">
       <div className="md:col-span-3 flex items-center">
        <SectionHead title="Reviews" className="mb-0" />
       </div>

      </div>

      <HomeReviews articles={shownReviews} />
      <SeeMoreBtn href="/reviews" label="Reviews" />
     </section>
    )}

    {/* AD SLOT BELOW REVIEWS */}
    {adsEnabled && (
    <div className="mb-10 md:mb-14 flex justify-center w-full">
      <div className="hidden sm:flex w-full bg-(--bg2) py-5 items-center justify-center border border-(--border)">
        <div className="w-full max-w-242.5 min-h-62.5 flex items-center justify-center px-4">
          <AdSlot slot="ADS-02" className="w-full" />
        </div>
      </div>
      <div className="flex sm:hidden w-screen relative left-[50%] -translate-x-1/2 bg-(--bg2) py-5 items-center justify-center border-y border-(--border)">
        <div className="w-full min-h-62.5 flex items-center justify-center px-4">
          <AdSlot slot="ADS-02" className="w-full" />
        </div>
      </div>
    </div>
    )}

    {/* NEW RELEASES */}
    {newReleaseGames.length > 0 && (
     <section className="mb-10 md:mb-14 last:mb-0">
      <SectionHead title="New Releases" />
      <NewReleases games={newReleaseGames} />
      <SeeMoreBtn href="/games" label="Games" />
     </section>
    )}


    {/* DEALS */}
    {(() => {
      const allDeals = [...dealArticles, ...hotDeals].filter((a, i, arr) => arr.findIndex(x => x.id === a.id) === i);
      if (allDeals.length === 0) return null;
      return (
       <section className="mb-10 md:mb-14 last:mb-0">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-4">
         <div className="md:col-span-3 flex items-center">
          <SectionHead title="Deals" className="mb-0" />
         </div>
        </div>
        <ReviewsGrid articles={allDeals.slice(0, 6)} />
        <SeeMoreBtn href="/deals" label="Deals" />
       </section>
      );
    })()}

    {/* GUIDES */}
    {guideArticles.length > 0 && (
     <section className="mb-14 md:mb-20 last:mb-0">
      <SectionHead title="Guides" />
      <HomeGuides articles={guideArticles.slice(0, 5)} />
      <SeeMoreBtn href="/guides" label="Guides" />
     </section>
    )}

    {/* CORE PICKS, with the poll beside it */}
    {(listicleArticles.length > 0 || homepagePoll2Id) && (
     <section className="mb-10 md:mb-14 last:mb-0">
      <SectionHead title="Core Picks" />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
       <div className="min-w-0">
        <CorePicks articles={listicleArticles.slice(0, 4)} />
        {listicleArticles.length > 0 && <SeeMoreBtn href="/lists" label="Core Picks" />}
       </div>

       {homepagePoll2Id && (
        <div className="min-w-0">
         <div className="relative overflow-hidden rounded-2xl border border-border bg-(--bg2)">
          <div className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-[#00866B] to-[#22d3ee] dark:from-[#00e5a0]" aria-hidden />
          <PollWidget pollId={homepagePoll2Id} />
         </div>

         {adsEnabled && (
          <div className="flex justify-center lg:sticky lg:top-25 mt-8 w-full">
           <div className="w-full bg-(--bg2) py-5 px-4 flex items-center justify-center border border-(--border)">
            <AdSlot slot="ADS-06" className="w-full flex justify-center" />
           </div>
          </div>
         )}
        </div>
       )}
      </div>
     </section>
    )}

   </div>


  </div>
 );
}
