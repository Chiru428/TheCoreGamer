import Link from 'next/link';
import { getInitials } from '@/lib/utils';

interface ListAuthorLinkProps {
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

/** Reading lists can belong to any user, staff or not — the role isn't known
 *  here, so this links to the profile page, which works for everyone. */
export default function ListAuthorLink({ username, displayName, avatarUrl }: ListAuthorLinkProps) {
  return (
    <Link href={`/users/${username}`} className="flex items-center gap-2 group">
      <div className="relative w-8 h-8 shrink-0 rounded-full overflow-hidden">
        {avatarUrl ? (
          <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-xs font-bold text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--green))' }}
          >
            {getInitials(displayName)}
          </div>
        )}
      </div>
      <span className="text-sm font-semibold group-hover:text-[#00c98a] transition-colors" style={{ color: '#00e5a0' }}>
        {displayName}
      </span>
    </Link>
  );
}
