import Link from 'next/link';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';

const GIBSON = { fontFamily: "'Gibson', sans-serif" };

interface ReleasedGame {
  id: string;
  slug: string;
  title: string;
  publisher?: string | null;
  coverImageUrl?: string | null;
  releaseDate?: string | null;
}

/** The latest released games as a row of covers: six across, three on small screens. */
export default function NewReleases({ games }: { games: ReleasedGame[] }) {
  if (!games?.length) return null;

  return (
    <div className="grid grid-cols-3 gap-x-3.5 gap-y-5 lg:grid-cols-6 lg:gap-x-5">
      {games.slice(0, 6).map((game) => (
        <Link key={game.id} href={`/games/${game.slug}`} className="group block min-w-0">
          <div className="relative mb-2.5 aspect-2/3 overflow-hidden rounded-xl bg-(--deep,#0d0d1a)">
            {game.coverImageUrl ? (
              <Image quality={100}
                src={game.coverImageUrl}
                alt=""
                fill
                unoptimized
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                sizes="(max-width: 1023px) 33vw, 200px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center"><Gamepad2 className="w-7 h-7 opacity-30" /></div>
            )}
            {game.releaseDate && (
              <p className="absolute inset-x-0 bottom-2 bg-black/70 px-1.5 py-1 text-center text-[10px] font-bold uppercase tracking-[0.08em] text-[#00e5a0] backdrop-blur-sm" style={GIBSON}>
                {new Date(game.releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            )}
          </div>
          <h3 className="post-card-title line-clamp-2 text-[15px] sm:text-[17px] font-bold leading-snug text-text-primary" style={GIBSON}>
            <span className="hover-underline-animation">{game.title}</span>
          </h3>
        </Link>
      ))}
    </div>
  );
}
