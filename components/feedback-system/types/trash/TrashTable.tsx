import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useFeedbackTypesTrash';
import TrashTableRow from './TrashTableRow';
import SortableHeader from './SortableHeader';

interface TrashTableProps {
    types: FeedbackType[];
    userCache: Record<string, User>;
    sortField: SortField;
    sortOrder: SortOrder;
    formatTimestamp: (timestamp: any) => string | null;
    onSort: (field: SortField) => void;
    onView: (type: FeedbackType) => void;
    onRestore: (type: FeedbackType) => void;
    onPermanentDelete: (type: FeedbackType) => void;
    onToggleActive: (id: string, isActive: boolean) => void;
}

export default function TrashTable({
    types,
    userCache,
    sortField,
    sortOrder,
    formatTimestamp,
    onSort,
    onView,
    onRestore,
    onPermanentDelete,
    onToggleActive,
}: TrashTableProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden ">
            <div className="overflow-x-auto">
                <table className="w-full min-w-max">
                    <thead className="bg-background border-b border-primary/10">
                        <tr>
                            {/* Name - Flexible/Wide */}
                            <th className="w-64 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader
                                    field="name"
                                    label="Name"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            {/* Heatmap - Fixed width */}
                            <th className="w-32 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader
                                    field="display.userHeatmap"
                                    label="Heatmap"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            {/* Status - Fixed width */}
                            <th className="w-32 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader
                                    field="isActive"
                                    label="Status"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            {/* Created By - Fixed width */}
                            <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader
                                    field="createdAt"
                                    label="Created By"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            {/* Deleted By - Fixed width */}
                            <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader
                                    field="deletedAt"
                                    label="Deleted By"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            {/* Actions - Fixed width */}
                            <th className="w-32 px-6 py-4 text-right text-sm font-semibold text-primary font-body">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {types.map((type, index) => (
                            <TrashTableRow
                                key={type.id}
                                type={type}
                                index={index}
                                userCache={userCache}
                                formatTimestamp={formatTimestamp}
                                onView={onView}
                                onRestore={onRestore}
                                onPermanentDelete={onPermanentDelete}
                                onToggleActive={onToggleActive}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
