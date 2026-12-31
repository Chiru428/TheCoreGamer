import type { PlayStatus } from '@/types';

export const PLAY_STATUS_LABELS: Record<PlayStatus, string> = {
  PLAYING: 'Still playing',
  FINISHED: 'Finished',
  COMPLETED: '100% completed',
  DROPPED: 'Dropped it',
};
