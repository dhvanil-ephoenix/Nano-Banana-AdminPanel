import { Icons } from '@/config/icons';
import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';

import { User } from '@/lib/types/user.types';
import Link from 'next/link';
import UserCell from './UserCell';

interface TableRowProps {
    group: FeedbackGroup;
    index: number;
    userCache: Record<string, User>;
    formatTimestamp: (timestamp: any) => string | null;
    onToggleActive: (id: string, isActive: boolean) => void;
    onDelete: (group: FeedbackGroup) => void;
}

export default function TableRow({
    group,
    index,
    userCache,
    formatTimestamp,
    onToggleActive,
    onDelete
}: TableRowProps) {
    return (
        <tr
            className={`transition-colors border-b border-primary/5 ${index % 2 === 0 ? 'bg-white hover:bg-background/50' : 'bg-background/30 hover:bg-background-200'
                }`}
        >
            {/* Name */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <div>
                    <p className="font-semibold text-primary line-clamp-1">{group.name}</p>
                    {group.description && (
                        <p className="text-xs text-secondary mt-0.5 max-w-[240px] truncate" title={group.description}>
                            {group.description}
                        </p>
                    )}
                </div>
            </td>

            {/* Priority */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-accent/10 text-accent">
                    #{group.priority}
                </span>
            </td>



            {/* Status */}
            <td className="px-6 py-4">
                <button
                    onClick={() => onToggleActive(group.id, !group.isActive)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${group.isActive ? 'bg-accent' : 'bg-secondary/30'
                        }`}
                    title={group.isActive ? 'Active' : 'Inactive'}
                >
                    <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${group.isActive ? 'translate-x-6' : 'translate-x-1'
                            }`}
                    />
                </button>
            </td>

            {/* Created By */}
            <td className="px-6 py-4 text-sm text-primary">
                <UserCell
                    user={userCache[group.createdBy] || null}
                    timestamp={group.createdAt}
                    formatTimestamp={formatTimestamp}
                />
            </td>

            {/* Updated By */}
            <td className="px-6 py-4 text-sm text-primary">
                <UserCell
                    user={group.updatedBy ? userCache[group.updatedBy] : null}
                    timestamp={group.updatedBy ? group.updatedAt : null}
                    formatTimestamp={formatTimestamp}
                    fallbackName="Not updated yet"
                />
            </td>

            {/* Actions */}
            <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                    <Link
                        href={`/feedback-system/groups/view/${group.id}`}
                        className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer shadow-sm"
                        title="View Details"
                    >
                        <Icons.eye size={18} />
                    </Link>
                    <Link
                        href={`/feedback-system/groups/edit/${group.id}`}
                        className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer shadow-sm"
                        title="Edit Group"
                    >
                        <Icons.edit size={18} />
                    </Link>
                    <button
                        onClick={() => onDelete(group)}
                        className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer shadow-sm"
                        title="Delete Group"
                    >
                        <Icons.trash size={18} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
