'use client';

import { useSearchParams } from 'next/navigation';
import ContentTypeHeading from '@/components/ui/ContentTypeHeading';

/** Heading that reflects the legacy ?type= filter (e.g. /guides?type=Mod Guide -> "Mod guides"). Client-side so the guides page can stay cached. */
export default function GuidesHeading() {
  const type = useSearchParams().get('type');
  return <ContentTypeHeading title={type ? `${type}s` : 'GUIDES'} />;
}
