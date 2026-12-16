import PlatformIcon from './PlatformIcon';
import { cn } from '@/lib/utils';

/** Shorter names for the hero; anything not listed is shown as is. */
const SHORT_NAMES: Record<string, string> = {
  'PC (Microsoft Windows)': 'PC',
  'PlayStation 5': 'PS5',
  'PlayStation 4': 'PS4',
  'PlayStation 3': 'PS3',
  'Xbox Series X|S': 'Series X|S',
  'Nintendo Switch': 'Switch',
  'Nintendo Switch 2': 'Switch 2',
};

/** Display order: PC, PlayStation, Xbox, Nintendo (newest first). Others follow as they came. */
const ORDER = [
  'PC (Microsoft Windows)',
  'PlayStation 5',
  'PlayStation 4',
  'PlayStation 3',
  'PlayStation 2',
  'PlayStation',
  'PlayStation Vita',
  'Xbox Series X|S',
  'Xbox One',
  'Xbox 360',
  'Xbox',
  'Nintendo Switch 2',
  'Nintendo Switch',
];

const rank = (p: string) => (ORDER.includes(p) ? ORDER.indexOf(p) : ORDER.length);

/** Platforms as icon + short name. Icons are white because brand colours vanish on the blue bar. */
export default function PlatformList({ platforms, className }: { platforms: string[]; className?: string }) {
  return (
    <span className={cn('flex flex-wrap items-center gap-x-4 gap-y-1 font-bold text-white', className)}>
      {[...platforms].sort((a, b) => rank(a) - rank(b)).map((p) => (
        <span key={p} className="inline-flex items-center gap-1.5 [&_svg]:text-white!" title={p}>
          <PlatformIcon platform={p} />
          {SHORT_NAMES[p] ?? p}
        </span>
      ))}
    </span>
  );
}
