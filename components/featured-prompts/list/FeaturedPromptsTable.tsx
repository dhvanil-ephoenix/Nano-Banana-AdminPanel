import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import { Category } from '@/lib/types/category.types';
import { SortField, SortOrder } from '@/lib/hooks/useFeaturedPromptsList';
import { TableColumn } from '@/lib/types/table.types';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

interface FeaturedPromptsTableProps {
  prompts: FeaturedPrompt[];
  userCache: Record<string, User>;
  categoryCache: Record<string, Category>;
  sortField: SortField;
  sortOrder: SortOrder;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: SortField) => void;
  onView: (prompt: FeaturedPrompt) => void;
  onEdit: (prompt: FeaturedPrompt) => void;
  onDelete: (prompt: FeaturedPrompt) => void;
  onToggleActive: (promptId: string, isActive: boolean) => void;
  onTryPrompt: (prompt: FeaturedPrompt) => void;
  columns: TableColumn[];
}

export default function FeaturedPromptsTable({
  prompts,
  userCache,
  categoryCache,
  sortField,
  sortOrder,
  formatTimestamp,
  onSort,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
  onTryPrompt,
  columns,
}: FeaturedPromptsTableProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              {columns.filter(col => col.isVisible).map(col => (
                <th 
                  key={col.id} 
                  className={`${col.widthClass || ''} px-6 py-4 text-sm font-semibold text-primary font-body ${
                    col.align === 'right' ? 'text-right' : 
                    col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.sortField ? (
                    <SortableHeader
                      field={col.sortField as SortField}
                      label={col.label}
                      currentSortField={sortField}
                      currentSortOrder={sortOrder}
                      onSort={onSort}
                    />
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {prompts.map((prompt, index) => (
              <TableRow
                key={prompt.id}
                prompt={prompt}
                index={index}
                userCache={userCache}
                categoryCache={categoryCache}
                formatTimestamp={formatTimestamp}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleActive={onToggleActive}
                onTryPrompt={onTryPrompt}
                columns={columns}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
