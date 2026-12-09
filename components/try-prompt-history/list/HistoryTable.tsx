import { TryPromptGeneration } from '@/lib/types/try-prompt-generation.types';
import { SortField, SortOrder } from '@/lib/hooks/useTryPromptHistoryList';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

interface HistoryTableProps {
  generations: TryPromptGeneration[];
  sortField: SortField;
  sortOrder: SortOrder;
  formatTimestamp: (timestamp: any) => string | null;
  getStatusColor: (status: string) => string;
  getStatusBadge: (status: string) => string;
  onSort: (field: SortField) => void;
  onView: (generation: TryPromptGeneration) => void;
  onDelete: (generation: TryPromptGeneration) => void;
}

export default function HistoryTable({
  generations,
  sortField,
  sortOrder,
  formatTimestamp,
  getStatusColor,
  getStatusBadge,
  onSort,
  onView,
  onDelete,
}: HistoryTableProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">Output</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="promptTitle"
                  label="Prompt"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">Tested By</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="provider"
                  label="Model"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">Input</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="status"
                  label="Status"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="createdAt"
                  label="Tested At"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-primary font-body">Actions</th>
            </tr>
          </thead>
          <tbody>
            {generations.map((generation, index) => (
              <TableRow
                key={generation.id}
                generation={generation}
                index={index}
                formatTimestamp={formatTimestamp}
                getStatusColor={getStatusColor}
                getStatusBadge={getStatusBadge}
                onView={onView}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
