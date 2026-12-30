import type { Metadata } from 'next';
import UserProfile from '@/components/public/users/UserProfile';

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `@${username}`,
    // Member pages are thin user content, so keep them out of search results.
    robots: { index: false, follow: true },
  };
}

export default async function UserProfilePage({ params }: Props) {
  const { username } = await params;
  // Keyed so tab and page state reset when moving between two profiles.
  return <UserProfile key={username} username={username} />;
}
