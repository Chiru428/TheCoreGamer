'use client';

import { useEffect } from 'react';
import { loadClarity, hasAnalyticsConsent } from '@/lib/clarity';
import { loadGA4, setConsent } from '@/lib/gtag';

/** Loads Clarity and GA4 after analytics consent — on mount for returning visitors, via event for new consent. */
export default function ClarityScript() {
  useEffect(() => {
    if (hasAnalyticsConsent()) {
      loadClarity();
      loadGA4();
    }

    const handleConsent = (e: Event) => {
      const detail = (e as CustomEvent<{ analytics: boolean }>).detail;
      const granted = !!detail?.analytics;
      if (granted) {
        loadClarity();
        loadGA4();
      }
      // Tell already-loaded scripts too, so switching analytics off takes effect at once.
      setConsent(granted);
      (window as unknown as { clarity?: (command: string, value: boolean) => void }).clarity?.('consent', granted);
    };

    window.addEventListener('consent-updated', handleConsent);
    return () => window.removeEventListener('consent-updated', handleConsent);
  }, []);

  return null;
}
