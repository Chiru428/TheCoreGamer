'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * The `?callbackUrl=…` part of the current address, for links between the sign-in and sign-up
 * pages. Read this way so neither page needs a Suspense boundary for useSearchParams.
 */
export function useReturnQuery(): string {
  const callbackUrl = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get('callbackUrl') ?? '',
    () => '',
  );
  return callbackUrl ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : '';
}
