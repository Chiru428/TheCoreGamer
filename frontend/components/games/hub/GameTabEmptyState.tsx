import EmptyState from '@/components/ui/empty/EmptyState';

const states = {
  review: { title: 'Our verdict is still unwritten.', description: 'No TheCoreGamer review published yet.' },
  community: { title: 'Every game starts a conversation.', description: 'No community ratings yet.' },
  articles: { title: 'No stories on the board.', description: 'News, guides, and features for this game will appear here.' },
  artwork: { title: 'Nothing in the gallery yet.', description: 'No official artwork available for this game yet.' },
  screenshots: { title: 'No moments captured yet.', description: 'Community screenshots will appear here.' },
  dlc: { title: 'No extras on the shelf.', description: 'No DLC or additional editions listed yet.' },
  prices: { title: 'No offers on the radar.', description: 'Pricing isn’t available for this game yet.' },
  similar: { title: 'No matches on the radar.', description: 'Similar-game recommendations aren’t available yet.' },
};

export default function GameTabEmptyState({ variant, compact = false, description }: {
  variant: keyof typeof states;
  compact?: boolean;
  description?: string;
}) {
  const { title, description: defaultDescription } = states[variant];
  return <EmptyState scene={variant} title={title} description={description ?? defaultDescription} compact={compact} />;
}
