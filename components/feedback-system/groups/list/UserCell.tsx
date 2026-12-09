import { Icons } from '@/config/icons';
import { User } from '@/lib/types/user.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface UserCellProps {
    user: User | null;
    timestamp?: any;
    formatTimestamp: (timestamp: any) => string | null;
    fallbackName?: string;
}

export default function UserCell({ user, timestamp, formatTimestamp, fallbackName = 'Unknown' }: UserCellProps) {
    const userName = user?.name || fallbackName;
    const userPhoto = getImageUrl(user?.image);

    return (
        <div className="flex flex-col gap-1 min-w-max">
            <div className="flex items-center gap-2 whitespace-nowrap">
                {userPhoto ? (
                    <img
                        src={userPhoto}
                        alt={userName}
                        className="w-6 h-6 rounded-full object-cover border border-accent/20"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                            if (placeholder) placeholder.style.display = 'flex';
                        }}
                    />
                ) : null}
                <div
                    className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center"
                    style={{ display: userPhoto ? 'none' : 'flex' }}
                >
                    <Icons.users size={12} className="text-accent" />
                </div>
                <span className="text-sm font-body">{userName}</span>
            </div>
            {timestamp && (
                <span className="text-xs text-secondary whitespace-nowrap font-body">
                    {formatTimestamp(timestamp)}
                </span>
            )}
        </div>
    );
}
