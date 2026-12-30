import Link from 'next/link';
import { cn } from '@/lib/utils';

interface ProfileLinkProps {
  username: string;
  /** Staff (the default) have an author page; everyone else has a member page. */
  isAuthor?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export default function ProfileLink({ username, isAuthor = true, className, style, children }: ProfileLinkProps) {
  return (
    <Link href={`/${isAuthor ? 'authors' : 'users'}/${username}`} className={cn('inline', className)} style={style}>
      {children}
    </Link>
  );
}
