import Image from 'next/image';
import Link from 'next/link';
import { Star, Gamepad2 } from 'lucide-react';
import { formatDate, getScoreColor, getScoreLabel } from '@/lib/utils';
import PlatformIcon from '@/components/games/hub/PlatformIcon';
import type { Article, GameReview } from '@/types';

/** Collapse platform names ("PC (Microsoft Windows)", "PlayStation 5"…) to one entry per family. */
function platformFamily(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes('pc') || p.includes('windows')) return 'windows';
  if (p.includes('playstation') || p === 'ps4' || p === 'ps5' || p.startsWith('ps ')) return 'playstation';
  if (p.includes('xbox')) return 'xbox';
  if (p.includes('mac') || p.includes('ios') || p.includes('ipad')) return 'apple';
  if (p.includes('linux')) return 'linux';
  if (p.includes('android')) return 'android';
  if (p.includes('nintendo') || p.includes('switch') || p.includes('wii') || p.includes('ds')) return 'nintendo';
  return p;
}

const FAMILY_LABEL: Record<string, string> = {
  windows: 'PC',
  playstation: 'PlayStation',
  xbox: 'Xbox',
  apple: 'Apple',
  linux: 'Linux',
  android: 'Android',
  nintendo: 'Nintendo',
};

const STORE_LINKS: { key: string; label: string; icon: string }[] = [
  { key: 'steam', label: 'Steam', icon: '/icons/links/steam.svg' },
  { key: 'epicgames', label: 'Epic Games', icon: '/icons/links/epicgames.svg' },
  { key: 'gog', label: 'GOG', icon: '/icons/links/gog.svg' },
  { key: 'playstation', label: 'PlayStation', icon: '/icons/links/playstation.svg' },
  { key: 'xbox', label: 'Xbox', icon: '/icons/links/xbox.svg' },
  { key: 'itch', label: 'itch.io', icon: '/icons/links/itchio.svg' },
];

/** Small uppercase heading used for every section of the right-hand panel. */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 text-[12px] font-extrabold uppercase tracking-[0.14em] text-text-dim">{children}</p>;
}

/**
 * Game card shown at the end of a review, right above "The Verdict".
 * Left: the full cover art with our score, title and the user rating. Right: clearly separated sections
 * (genres, platforms, critics, details, where to buy) that only appear when the data exists.
 * Colours come from the theme variables so it works in both dark and light mode; only the
 * text laid over the cover photo is fixed white.
 */
export default function ReviewInfoCard({ article, review }: { article: Article; review: GameReview }) {
  const game = review.game;
  const showScore = review.showReviewDetails !== false;
  const score = Number(review.reviewScore);
  const scoreColor = getScoreColor(score);
  const gameSlug = game?.slug || article.games?.[0]?.slug;
  const gameHref = gameSlug ? `/games/${gameSlug}` : null;
  const cover = game?.coverImageUrl;

  const reviewedOn = review.platformsTested ?? [];
  const communityScore = article.communityScore;
  const communityCount = article.communityRatingCount ?? 0;
  // The star row shows the community (user) rating, not our review score
  const filledStars = communityScore != null ? Math.round(Math.max(0, Math.min(10, communityScore))) : 0;

  const genres = review.genres ?? [];
  const families = Array.from(new Set((review.platforms ?? []).map(platformFamily))).slice(0, 7);
  const platformByFamily = new Map((review.platforms ?? []).map((p) => [platformFamily(p), p]));

  const criticScore = game?.aggregatedRating && game.aggregatedRating > 0 ? game.aggregatedRating : null;
  const criticCount = game?.aggregatedRatingCount ?? 0;

  const ageRating = game?.esrbRating
    ? { label: 'ESRB', value: game.esrbRating }
    : game?.pegiRating
      ? { label: 'PEGI', value: game.pegiRating }
      : null;

  const websites = (game?.websitesJson ?? {}) as Record<string, string | undefined>;
  const stores = STORE_LINKS.map((s) => {
    const href =
      websites[s.key] ||
      (s.key === 'steam' && game?.steamAppId ? `https://store.steampowered.com/app/${game.steamAppId}` : undefined);
    return href ? { ...s, href } : null;
  }).filter((s): s is { key: string; label: string; icon: string; href: string } => s !== null);

  const details: { label: string; value: string }[] = [
    review.releaseDate ? { label: 'Released', value: formatDate(review.releaseDate) } : null,
    ageRating ? { label: ageRating.label, value: ageRating.value } : null,
    review.developer ? { label: 'Developer', value: review.developer } : null,
    review.publisher ? { label: 'Publisher', value: review.publisher } : null,
  ].filter((d): d is { label: string; value: string } => d !== null);

  return (
    <section
      aria-label="Game details"
      className="mb-6 mt-2 overflow-hidden rounded-2xl border border-border md:mt-6 bg-bg-surface shadow-lg grid md:grid-cols-[300px_1fr]"
    >
      {/* ── Left: the whole cover, with our score, title and the user rating over its foot ── */}
      {/* From md up the panel is 2:3 like the cover art (300 × 450). On phones it is capped at 400px so the
          card is not mostly picture. Any space around the uncropped cover is filled by a blurred copy. */}
      <div className="relative h-100 overflow-hidden bg-[#101319] md:h-auto md:min-h-112.5">
        {cover ? (
          <>
            <Image src={cover} alt="" aria-hidden fill unoptimized sizes="300px" className="scale-110 object-cover opacity-50 blur-xl" />
            <Image
              src={cover}
              alt={`${review.gameTitle} cover art`}
              fill
              unoptimized
              sizes="(min-width: 768px) 300px, 100vw"
              className="object-contain object-top"
            />
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center text-white/20">
            <Gamepad2 className="h-16 w-16" />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-linear-to-t from-black/90 via-black/60 to-transparent px-5 pb-4 pt-14 text-white">
          {showScore && (
            <div className="flex items-center gap-3.5">
              {/* Same tinted score box as the review cards, on a dark base so it reads over any cover */}
              <div
                className="flex min-w-19 shrink-0 items-baseline justify-center rounded-xl border px-3 py-2.5 backdrop-blur-sm"
                style={{
                  borderColor: `color-mix(in srgb, ${scoreColor} 70%, transparent)`,
                  background: `color-mix(in srgb, ${scoreColor} 30%, rgba(0, 0, 0, 0.65))`,
                }}
                aria-label={`TheCoreGamer score ${score.toFixed(1)} out of 10`}
              >
                <span className="text-[28px] font-black leading-none">{score.toFixed(1)}</span>
                <span className="ml-0.5 text-[12px] font-bold text-white/70">/10</span>
              </div>
              <div className="min-w-0">
                <p className="font-gibson text-[20px] font-extrabold uppercase tracking-wider" style={{ color: scoreColor }}>
                  {getScoreLabel(score)}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-white/80">
                  <Image src="/logo_circle_white.svg" alt="" width={18} height={18} unoptimized />
                  TheCoreGamer
                </p>
              </div>
            </div>
          )}

          <div>
            <h2 className="text-[22px] font-bold leading-tight">
              {gameHref ? (
                <Link href={gameHref} className="hover:underline">
                  {review.gameTitle}
                </Link>
              ) : (
                review.gameTitle
              )}
            </h2>
            {reviewedOn.length > 0 && (
              <p className="mt-1 text-[14px] font-semibold text-white/75">Reviewed on {reviewedOn.join(', ')}</p>
            )}
          </div>

          {/* Stars = the community (user) rating. Hidden until someone has rated. */}
          {showScore && communityScore != null && (
            <div
              className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3 py-2"
              title={`User rating: ${communityScore.toFixed(1)}/10`}
            >
              <div className="flex items-center gap-0.5" aria-label={`User rating: ${communityScore.toFixed(1)} out of 10`}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4.25 w-4.25 ${i < filledStars ? 'fill-[#e6b23a] text-[#e6b23a]' : 'fill-white/25 text-white/25'}`}
                  />
                ))}
              </div>
              <span className="text-[13px] font-semibold text-white/80">
                {communityScore.toFixed(1)} · {communityCount} user{communityCount === 1 ? '' : 's'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Right: sections ───────────────────────── */}
      <div className="flex min-w-0 flex-col divide-y divide-border *:flex *:grow *:flex-col *:justify-center">
        {genres.length > 0 && (
          <div className="px-5 py-3">
            <SectionLabel>Genres</SectionLabel>
            <div className="flex flex-wrap gap-2.5">
              {genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-border bg-bg-elevated px-3 py-0.5 text-[13px] font-semibold text-text-primary"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        )}

        {families.length > 0 && (
          <div className="px-5 py-3">
            <SectionLabel>Platforms</SectionLabel>
            <div className="flex flex-wrap gap-2.5">
              {families.map((f) => (
                <span
                  key={f}
                  title={platformByFamily.get(f)}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-bg-elevated px-2.5 py-1 text-[13px] font-semibold text-text-primary"
                >
                  <span className="inline-flex text-[16px]">
                    <PlatformIcon platform={platformByFamily.get(f) ?? f} />
                  </span>
                  {FAMILY_LABEL[f] ?? platformByFamily.get(f) ?? f}
                </span>
              ))}
            </div>
          </div>
        )}

        {criticScore != null && (
          <div className="px-5 py-3">
            <SectionLabel>Critics</SectionLabel>
            <div className="flex items-center gap-4">
              <div
                className="flex h-10 min-w-14 shrink-0 items-center justify-center rounded-xl border px-2.5 text-text-primary"
                style={{
                  borderColor: `color-mix(in srgb, ${getScoreColor(criticScore / 10)} 45%, transparent)`,
                  background: `color-mix(in srgb, ${getScoreColor(criticScore / 10)} 14%, transparent)`,
                }}
                aria-label={`IGDB critics average ${Math.round(criticScore)} out of 100`}
              >
                <span className="text-[18px] font-black leading-none">{Math.round(criticScore)}</span>
              </div>
              <div>
                <p className="text-[15px] font-bold leading-tight text-text-primary">
                  {getScoreLabel(criticScore / 10)}
                </p>
                <p className="text-[13px] text-text-muted">
                  IGDB critics average
                  {criticCount > 0 && ` · ${criticCount} review${criticCount === 1 ? '' : 's'}`}
                </p>
              </div>
            </div>
          </div>
        )}

        {details.length > 0 && (
          <div className="px-5 py-3">
            <SectionLabel>Details</SectionLabel>
            <dl className="grid grid-cols-[repeat(auto-fit,minmax(115px,1fr))] gap-x-4 gap-y-2">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-[13px] font-semibold text-text-dim">{d.label}</dt>
                  <dd className="wrap-break-word text-[14px] font-semibold text-text-primary">{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {stores.length > 0 && (
          <div className="px-5 py-3">
            <SectionLabel>Buy on</SectionLabel>
            <div className="flex flex-wrap gap-2.5">
              {stores.slice(0, 4).map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  title={`Buy on ${s.label}`}
                  className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-border bg-bg-elevated px-4 text-[14px] font-semibold text-text-primary transition-colors hover:border-(--brand-green) hover:text-(--brand-green)"
                >
                  <Image src={s.icon} alt="" width={20} height={20} unoptimized />
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
