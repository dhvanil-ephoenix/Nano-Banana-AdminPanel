import { User } from '@/lib/types/user.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface UserCellProps {
  user: User | null;
  email?: string;
  timestamp?: any;
  formatTimestamp?: (timestamp: any) => string | null;
}

export default function UserCell({ user, email }: UserCellProps) {
  if (!user) {
    return <span className="text-sm text-secondary">Unknown</span>;
  }

  const displayEmail = email || user.email;

  return (
    <div className="flex items-center gap-2">
      {getImageUrl(user.image) ? (
        <img
          src={getImageUrl(user.image)}
          alt={user?.name}
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-xs font-semibold">
          {user.name.charAt(0).toUpperCase()}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-primary truncate">{user.name}</p>
        {displayEmail && (
          <p className="text-xs text-secondary truncate">{displayEmail}</p>
        )}
      </div>
    </div>
  );
}
