import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useFeedbackGroupsList';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

interface GroupsTableProps {
    groups: FeedbackGroup[];
    userCache: Record<string, User>;
    formatTimestamp: (timestamp: any) => string | null;
    sortField: SortField;
    sortOrder: SortOrder;
    onSort: (field: SortField) => void;
    onToggleActive: (id: string, isActive: boolean) => void;
    onDelete: (group: FeedbackGroup) => void;
}

export default function GroupsTable({
    groups,
    userCache,
    formatTimestamp,
    sortField,
    sortOrder,
    onSort,
    onToggleActive,
    onDelete,
}: GroupsTableProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden font-body">
            <div className="overflow-x-auto">
                <table className="w-full table-fixed">
                    <thead className="bg-background border-b border-primary/10">
                        <tr>
                            <th className="w-64 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader field="name" label="Name" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="w-24 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader field="priority" label="Priority" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>

                            <th className="w-24 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader field="isActive" label="Status" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader field="createdAt" label="Created By" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                                <SortableHeader field="updatedAt" label="Updated By" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="w-40 px-6 py-4 text-right text-sm font-semibold text-primary font-body">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map((group, index) => (
                            <TableRow
                                key={group.id}
                                group={group}
                                index={index}
                                userCache={userCache}
                                formatTimestamp={formatTimestamp}
                                onToggleActive={onToggleActive}
                                onDelete={onDelete}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
