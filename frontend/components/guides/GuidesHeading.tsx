'use client';

import { useSearchParams } from 'next/navigation';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';

/** Heading that reflects the legacy ?type= filter (e.g. /guides?type=Mod Guide -> "Mod guides"). Client-side so the guides page can stay cached. */
export default function GuidesHeading({ children }: { children?: React.ReactNode }) {
  const type = useSearchParams().get('type');
  return (
    <ContentTypeHeading
      title={type ? `${type}s` : 'GUIDES'}
      description="Walkthroughs, mod guides, tips and how-tos to help you get more out of the games you play."
    >
      {children}
    </ContentTypeHeading>
  );
}
