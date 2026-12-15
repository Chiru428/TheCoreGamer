'use client';

import { useState, useMemo } from 'react';
import ImageLightbox, { type LightboxImage } from '@/components/ui/ImageLightbox';

interface Props {
  images: { src: string; alt: string; caption?: string; credit?: string }[];
  initialIndex: number;
  onClose: () => void;
}

/**
 * Lightbox for the multi-image sections of an article (carousel and 2–4 image grids).
 * It is the same viewer as the game media tab (`ImageLightbox`): large 16:9 box, wrap-around
 * arrows over the image edges, arrow keys, and a thumbnail strip that scrolls with the
 * mouse wheel or by dragging.
 */
export default function GalleryLightbox({ images, initialIndex, onClose }: Props) {
  const [index, setIndex] = useState(initialIndex);

  const items: LightboxImage[] = useMemo(
    () =>
      images.map((img, i) => {
        // "Caption | Credit: Someone" is shown with the credit dimmed, like the media tab
        const caption = img.caption
          ? img.credit
            ? `${img.caption} | Credit: ${img.credit}`
            : img.caption
          : img.credit
            ? `Credit: ${img.credit}`
            : img.alt || null;
        return { id: `${i}-${img.src}`, imageUrl: img.src, caption };
      }),
    [images]
  );

  if (items.length === 0) return null;

  return <ImageLightbox screenshots={items} index={index} onClose={onClose} onNavigate={setIndex} />;
}
