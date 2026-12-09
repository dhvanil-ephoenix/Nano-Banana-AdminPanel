import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useFeedbackGroupsTrash';
import SortableHeader from './SortableHeader';
import TrashTableRow from './TrashTableRow';

interface TrashTableProps {
    groups: FeedbackGroup[];
    userCache: Record<string, User>;
    sortField: SortField;
    sortOrder: SortOrder;
    formatTimestamp: (timestamp: any) => string;
    onSort: (field: SortField) => void;
    onRestore: (group: FeedbackGroup) => void;
    onPermanentDelete: (group: FeedbackGroup) => void;
}

export default function TrashTable({
    groups,
    userCache,
    sortField,
    sortOrder,
    formatTimestamp,
    onSort,
    onRestore,
    onPermanentDelete,
}: TrashTableProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden font-body">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-background border-b border-primary/10">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader
                                    field="name"
                                    label="Name"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader
                                    field="priority"
                                    label="Priority"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                Created By
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader
                                    field="deletedAt"
                                    label="Deleted At"
                                    currentSortField={sortField}
                                    currentSortOrder={sortOrder}
                                    onSort={onSort}
                                />
                            </th>
                            <th className="px-6 py-4 text-right text-sm font-semibold text-primary">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map((group, index) => (
                            <TrashTableRow
                                key={group.id}
                                group={group}
                                index={index}
                                userCache={userCache}
                                formatTimestamp={formatTimestamp}
                                onRestore={onRestore}
                                onPermanentDelete={onPermanentDelete}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
