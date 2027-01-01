import Image from 'next/image';

interface Props {
  src: string;
  alt: string;
  credit?: string | null;
  priority?: boolean;
}

export default function FeaturedImage({ src, alt, credit, priority }: Props) {
  return (
    <>
      <div className="relative w-full aspect-video overflow-hidden mt-4 md:mt-6 rounded-xl border-0">
        <Image quality={100} 
          src={src} 
          alt={alt} 
          fill 
          className="object-cover object-center" 
          priority={priority} 
          sizes="(max-width: 1024px) 100vw, 1280px" 
        />
      </div>
      {credit && (
        <p className="text-[11px] text-text-dim mt-1 mb-1.5">
          © {credit}
        </p>
      )}
    </>
  );
}
