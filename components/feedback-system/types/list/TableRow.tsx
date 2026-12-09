import { Icons } from '@/config/icons';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import Link from 'next/link';
import UserCell from '../../groups/list/UserCell';

const HEATMAP_COLORS: Record<string, string> = {
    low: 'bg-accent/10 text-accent',
    medium: 'bg-secondary/20 text-secondary',
    high: 'bg-secondary/30 text-secondary',
};

interface TableRowProps {
    type: FeedbackType;
    index: number;
    userCache: Record<string, any>;
    onToggleActive: (id: string, isActive: boolean) => void;
    onDelete: (type: FeedbackType) => void;
    formatTimestamp: (timestamp: any) => string | null;
}

export default function TableRow({
    type,
    index,  
    userCache,
    onToggleActive,
    onDelete,
    formatTimestamp,
}: TableRowProps) {
    const createdByUser = type.createdBy ? userCache[type.createdBy] : null;
    const updatedByUser = type.updatedBy ? userCache[type.updatedBy] : null;

    return (
        <tr
            className={`transition-colors ${index % 2 === 0 ? 'bg-white hover:bg-background/50' : 'bg-background hover:bg-background-200'
                }`}
        >
            {/* Name */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <p className="font-semibold text-primary max-w-sm">{type.name}</p>
                <p className="text-xs text-secondary mt-0.5">{type.flow.length} flow step{type.flow.length !== 1 ? 's' : ''}</p>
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

            {/* Updated By */}
            <td className="px-6 py-4 text-sm text-primary font-body">
                <UserCell
                    user={updatedByUser}
                    timestamp={type.updatedBy ? type.updatedAt : null}
                    formatTimestamp={formatTimestamp}
                    fallbackName="Not updated yet"
                />
            </td>

            {/* Actions */}
            <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                    <Link
                        href={`/feedback-system/types/view/${type.id}`}
                        className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                        title="View"
                    >
                        <Icons.eye size={18} />
                    </Link>
                    <Link
                        href={`/feedback-system/types/edit/${type.id}`}
                        className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
                        title="Edit"
                    >
                        <Icons.edit size={18} />
                    </Link>
                    <button
                        onClick={() => onDelete(type)}
                        className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
                        title="Delete"
                    >
                        <Icons.trash size={18} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
