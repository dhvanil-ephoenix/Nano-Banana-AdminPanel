import { Icons } from '@/config/icons';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import UserCell from '@/components/prompts/list/UserCell';

const HEATMAP_COLORS: Record<string, string> = {
    low: 'bg-accent/10 text-accent',
    medium: 'bg-secondary/20 text-secondary',
    high: 'bg-secondary/30 text-secondary',
};

interface TrashTableRowProps {
    type: FeedbackType;
    index: number;
    userCache: Record<string, User>;
    formatTimestamp: (timestamp: any) => string | null;
    onView: (type: FeedbackType) => void;
    onRestore: (type: FeedbackType) => void;
    onPermanentDelete: (type: FeedbackType) => void;
    onToggleActive: (id: string, isActive: boolean) => void;
}

export default function TrashTableRow({
    type,
    index,
    userCache,
    formatTimestamp,
    onView,
    onRestore,
    onPermanentDelete,
    onToggleActive,
}: TrashTableRowProps) {
    const createdByUser = type.createdBy ? userCache[type.createdBy] : null;
    const deletedByUser = type.deletedBy ? userCache[type.deletedBy] : null;

    return (
        <tr
            className={`transition-colors ${index % 2 === 0
                ? 'bg-white hover:bg-background/50'
                : 'bg-background hover:bg-background-200'
                }`}
        >
            {/* Name */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <p className="font-semibold text-primary max-w-sm">{type.name || 'Untitled Feedback'}</p>
                <p className="text-xs text-secondary mt-0.5">{type.flow?.length || 0} flow step{type.flow?.length !== 1 ? 's' : ''}</p>
            </td>



            {/* Heatmap */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium capitalize ${HEATMAP_COLORS[type.display.userHeatmap] ?? 'bg-background text-secondary'
                        }`}
                >
                    {type.display.userHeatmap}
                </span>
            </td>

            {/* Status (Toggle) */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <button
                    onClick={() => onToggleActive(type.id, !type.isActive)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${type.isActive ? 'bg-accent' : 'bg-secondary/30'}`}
                >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${type.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
            </td>

            {/* Created By */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <UserCell
                    user={createdByUser}
                    timestamp={type.createdAt}
                    formatTimestamp={formatTimestamp}
                />
            </td>

            {/* Deleted By */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <UserCell
                    user={deletedByUser}
                    timestamp={type.deletedAt}
                    formatTimestamp={formatTimestamp}
                />
            </td>

            {/* Actions */}
            <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                    <button
                        onClick={() => onView(type)}
                        className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer shadow-xs"
                        title="View Details"
                    >
                        <Icons.eye size={18} />
                    </button>
                    <button
                        onClick={() => onRestore(type)}
                        className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer shadow-xs"
                        title="Restore"
                    >
                        <Icons.rotateCcw size={18} />
                    </button>
                    <button
                        onClick={() => onPermanentDelete(type)}
                        className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer shadow-xs"
                        title="Permanently Delete"
                    >
                        <Icons.trash size={18} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
