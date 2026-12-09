import { Prompt } from '@/lib/types/prompt.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/usePromptsList';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';
import { TableColumn } from '@/lib/types/table.types';

interface PromptsTableProps {
  prompts: Prompt[];
  userCache: Record<string, User>;
  sortField: SortField;
  sortOrder: SortOrder;
  getCategoryName: (categoryId: string) => string;
  getSubcategoryName: (categoryId: string, subcategoryId: string) => string;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: SortField) => void;
  onView: (prompt: Prompt) => void;
  onEdit: (prompt: Prompt) => void;
  onDelete: (prompt: Prompt) => void;
  onToggleTrending: (promptId: string, isTrending: boolean) => void;
  onToggleShuffleLock: (promptId: string, currentStatus: boolean) => void;
  onUpdateOrder: (promptId: string, newOrder: number) => void;
  onTryPrompt: (prompt: Prompt) => void;
  columns: TableColumn[];
}

export default function PromptsTable({
  prompts,
  userCache,
  sortField,
  sortOrder,
  getCategoryName,
  getSubcategoryName,
  formatTimestamp,
  onSort,
  onView,
  onEdit,
  onDelete,
  onToggleTrending,
  onToggleShuffleLock,
  onUpdateOrder,
  onTryPrompt,
  columns,
}: PromptsTableProps) {
  const isColVisible = (id: string) => columns.find(c => c.id === id)?.isVisible;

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
          <tbody className="divide-y divide-primary/10">
            {prompts.map((prompt, index) => (
              <TableRow
                key={prompt.id}
                prompt={prompt}
                index={index}
                userCache={userCache}
                getCategoryName={getCategoryName}
                getSubcategoryName={getSubcategoryName}
                formatTimestamp={formatTimestamp}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleTrending={onToggleTrending}
                onToggleShuffleLock={onToggleShuffleLock}
                onUpdateOrder={onUpdateOrder}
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
