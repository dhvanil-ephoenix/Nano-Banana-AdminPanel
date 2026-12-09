import { Icons } from '@/config/icons';
import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import UserCell from '../list/UserCell';
import Link from 'next/link';

interface TrashTableRowProps {
    group: FeedbackGroup;
    index: number;
    userCache: Record<string, User>;
    formatTimestamp: (timestamp: any) => string;
    onRestore: (group: FeedbackGroup) => void;
    onPermanentDelete: (group: FeedbackGroup) => void;
}

export default function TrashTableRow({
    group,
    index,
    userCache,
    formatTimestamp,
    onRestore,
    onPermanentDelete,
}: TrashTableRowProps) {
    const deletedByUser = group.deletedBy ? userCache[group.deletedBy] : null;
    const createdByUser = group.createdBy ? userCache[group.createdBy] : null;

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
                        <p className="text-xs text-secondary mt-0.5 max-w-[200px] truncate" title={group.description}>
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

            {/* Created By */}
            <td className="px-6 py-4 text-sm text-primary">
                <UserCell
                    user={createdByUser || null}
                    timestamp={group.createdAt}
                    formatTimestamp={formatTimestamp}
                />
            </td>

            {/* Deleted By with Time */}
            <td className="px-6 py-4 text-sm text-primary">
                <UserCell
                    user={deletedByUser || null}
                    timestamp={group.deletedAt}
                    formatTimestamp={formatTimestamp}
                />
            </td>

            {/* Actions */}
            <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                    <Link
                        href={`/feedback-system/groups/view/${group.id}?from=trash`}
                        className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                        title="View Details"
                    >
                        <Icons.eye size={18} />
                    </Link>
                    <button
                        onClick={() => onRestore(group)}
                        className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
                        title="Restore Group"
                    >
                        <Icons.rotateCcw size={18} />
                    </button>
                    <button
                        onClick={() => onPermanentDelete(group)}
                        className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
                        title="Delete Permanently"
                    >
                        <Icons.trash size={18} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
