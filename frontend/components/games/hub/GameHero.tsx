'use client';

import Image from 'next/image';
import { formatDate } from '@/lib/utils';
import { getDisplayReleaseStatus } from '@/lib/gameRelease';
import type { GameHubData } from '@/types';
import GameRatingBox from './GameRatingBox';
import GameActions from './GameActions';
import PlatformList from './PlatformList';



interface GameHeroProps {
  game: GameHubData;
  slug: string;
}

export default function GameHero({ game, slug }: GameHeroProps) {
  const releaseDateText = game.releaseDate ? formatDate(game.releaseDate) : 'TBA';

  const displayReleaseStatus = getDisplayReleaseStatus(game);



  return (
    <section className="relative w-full flex flex-col">

      {/* Backdrop Image — desktop only */}
      <div className="relative w-full md:h-[440px] xl:h-[470px] overflow-hidden hidden md:block">
        {(game.backgroundImageUrl || game.coverImageUrl) && (
          <div
            className="absolute inset-0 bg-cover bg-top"
            style={{ backgroundImage: `url(${game.backgroundImageUrl || game.coverImageUrl})` }}
            aria-hidden
          />
        )}
        {/* Dark overlay for readability */}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Blue Info Bar */}
      <div className="w-full bg-[#2453A4] text-white relative z-10">
        {/* Subtle fade at the top inner edge of the blue bar — desktop only */}
        <div className="absolute top-0 inset-x-0 h-8 bg-gradient-to-b from-black/20 to-transparent pointer-events-none hidden md:block" />

        {/* -- MOBILE layout --------------------------------------------- */}
        <div className="md:hidden pt-6 pb-6 flex flex-col">
          {/* Large Cover Art — centered at top */}
          <div className="flex justify-center px-6">
            <div className="w-[300px] bg-[#1c3e8a] p-2 border-2 border-white/40 shadow-xl">
              <div className="w-full aspect-[2/3] relative overflow-hidden">
                {game.coverImageUrl ? (
                  <Image
                    src={game.coverImageUrl}
                    alt={`${game.title} cover art`}
                    fill
                    style={{ objectFit: 'cover' }}
                    sizes="300px"
                    priority
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-bg3 text-text text-3xl font-bold">
                    {game.title.charAt(0)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details below cover */}
          <div className="mt-5 flex flex-col gap-3 w-[300px] mx-auto">
            {/* Title */}
            <h1 className="text-[30px] font-black font-display leading-tight break-words text-center" title={game.title}>
              {game.title}
            </h1>

            {/* Metadata rows — stacked centered on mobile */}
            <div className="flex flex-col items-center gap-3 text-[16px] text-white/70 w-full">
              {displayReleaseStatus && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[12px] font-bold uppercase tracking-widest text-white/50">Status</span>
                  <strong className="text-white font-bold text-center">{displayReleaseStatus}</strong>
                </div>
              )}
              {releaseDateText && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[12px] font-bold uppercase tracking-widest text-white/50">Release Date</span>
                  <strong className="text-white font-bold text-center">{releaseDateText}</strong>
                </div>
              )}
              {game.platforms && game.platforms.length > 0 && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[12px] font-bold uppercase tracking-widest text-white/50">System</span>
                  <PlatformList platforms={game.platforms} className="justify-center" />
                </div>
              )}
              {game.publisher && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[12px] font-bold uppercase tracking-widest text-white/50">Publisher</span>
                  <strong className="text-white font-bold text-center">{game.publisher}</strong>
                </div>
              )}
              {game.developer && (
                <div className="flex flex-col items-center gap-0.5">
                  <span className="text-[12px] font-bold uppercase tracking-widest text-white/50">Developer</span>
                  <strong className="text-white font-bold text-center">{game.developer}</strong>
                </div>
              )}
            </div>

            <GameActions game={game} slug={slug} className="justify-center mt-2" />
          </div>

          {/* Rating Box (score tiles + quick rate; disabled for unreleased games).
              Outside the 300px column above so it can use the full screen width. */}
          <div className="mt-6 px-4 w-full max-w-[560px] mx-auto">
            <GameRatingBox game={game} slug={slug} />
          </div>
        </div>

        {/* -- DESKTOP layout -------------------------------------------- */}
        {/* On xl+ the cover and the rating box are both absolutely positioned and rise above the bar,
            so the bar height is set only by the title/metadata. Below xl there is not enough width
            beside the metadata, so the rating box stacks underneath it instead. */}
        <div className="max-w-[1280px] mx-auto pr-4 lg:pr-8 relative min-h-[140px] hidden md:flex md:flex-col md:items-start xl:flex-row xl:items-center xl:min-h-[240px] justify-between pb-4 pt-4 pl-4 md:pl-[280px] lg:pl-[300px]">

          {/* Absolute Cover Art (Breaks out of the blue bar upwards) */}
          <div className="absolute bottom-[-50px] left-4 lg:left-8 w-[260px] bg-[#2453A4] p-3 pb-[50px] z-20">
            <div className="w-full aspect-[2/3] relative border-4 border-white bg-bg3 overflow-hidden">
              {game.coverImageUrl ? (
                <Image
                  src={game.coverImageUrl}
                  alt={`${game.title} cover art`}
                  fill
                  style={{ objectFit: 'cover' }}
                  sizes="260px"
                  priority
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-bg3 text-text text-4xl font-bold">
                  {game.title.charAt(0)}
                </div>
              )}
            </div>
          </div>

          {/* Left Metadata (Title, System, etc) */}
          <div className="flex flex-col gap-2 z-10 has-[[aria-expanded=true]]:z-30 py-4 flex-1 min-w-0 w-full xl:w-auto pr-4 md:pr-8 xl:pr-[460px]">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl md:text-[40px] font-black font-display leading-tight line-clamp-2 break-words max-w-[450px] md:max-w-[560px]" style={{ textWrap: 'balance' }} title={game.title}>{game.title}</h1>
            </div>
            
            <div className="flex flex-col gap-2 text-[16px] text-white/70">
              {(displayReleaseStatus || releaseDateText) && (
                <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                  {displayReleaseStatus && <span className="inline-flex gap-2"><span>Status:</span> <strong className="text-white">{displayReleaseStatus}</strong></span>}
                  {releaseDateText && <span className="inline-flex gap-2"><span>Release Date:</span> <strong className="text-white">{releaseDateText}</strong></span>}
                </div>
              )}
              {game.platforms && game.platforms.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                  <span className="inline-flex gap-2"><span>System:</span> <PlatformList platforms={game.platforms} /></span>
                </div>
              )}
              {(game.publisher || game.developer) && (
                <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                  {game.publisher && <span className="inline-flex gap-2"><span>Publisher:</span> <strong className="text-white">{game.publisher}</strong></span>}
                  {game.developer && <span className="inline-flex gap-2"><span>Developer:</span> <strong className="text-white">{game.developer}</strong></span>}
                </div>
              )}
            </div>

            <GameActions game={game} slug={slug} className="mt-3" />
          </div>

          {/* Right Ratings — floats above the bar on xl+ */}
          <div className="relative z-10 mt-2 xl:mt-0 xl:absolute xl:right-8 xl:bottom-4">
            <GameRatingBox game={game} slug={slug} />
          </div>

        </div>
      </div>
    </section>
  );
}
