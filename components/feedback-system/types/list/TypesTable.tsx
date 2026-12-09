import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

import { SortField } from '@/lib/hooks/useFeedbackTypesList';
type SortOrder = 'asc' | 'desc';

interface TypesTableProps {
    types: FeedbackType[];
    userCache: Record<string, any>;
    sortField: SortField;
    sortOrder: SortOrder;
    onSort: (field: SortField) => void;
    onToggleActive: (id: string, isActive: boolean) => void;
    onDelete: (type: FeedbackType) => void;
    formatTimestamp: (timestamp: any) => string | null;
}

export default function TypesTable({
    types,
    userCache,
    sortField,
    sortOrder,
    onSort,
    onToggleActive,
    onDelete,
    formatTimestamp,
}: TypesTableProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden font-body">
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-background border-b border-primary/10">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader field="name" label="Name" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader field="display.userHeatmap" label="Heatmap" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader field="isActive" label="Status" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader field="createdAt" label="Created By" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-primary">
                                <SortableHeader field="updatedAt" label="Updated By" currentSortField={sortField} currentSortOrder={sortOrder} onSort={onSort} />
                            </th>
                            <th className="px-6 py-4 text-right text-sm font-semibold text-primary">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {types.map((type, index) => (
                            <TableRow
                                key={type.id}
                                type={type}
                                index={index}
                                userCache={userCache}
                                onToggleActive={onToggleActive}
                                onDelete={onDelete}
                                formatTimestamp={formatTimestamp}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
