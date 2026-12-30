import { Newspaper } from 'lucide-react';

/** One large picture, with up to two more stacked beside it. Sits inside a `group`. */
export default function ListCollage({ images }: { images: (string | null)[] }) {
  return (
    <div className={`grid h-full gap-0.5 ${images.length > 1 ? 'grid-cols-[2fr_1fr] grid-rows-2' : ''}`}>
      {images.map((url, i) => (
        <div key={i} className={`overflow-hidden bg-black/5 dark:bg-white/5 grid place-items-center ${images.length > 1 && (i === 0 || images.length === 2) ? 'row-span-2' : ''}`}>
          {url ? (
            <img src={url} alt="" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" loading="lazy" />
          ) : (
            <Newspaper className="w-6 h-6 text-text-muted" />
          )}
        </div>
      ))}
    </div>
  );
}
