import { Icons } from '@/config/icons';

import { TableColumn } from '@/lib/types/table.types';
import TableColumnSelector from '@/components/shared/TableColumnSelector';

interface SearchFilterBarProps {
  searchQuery: string;
  hasActiveFilters: boolean;
  totalPrompts: number;
  filteredCount: number;
  onSearchChange: (query: string) => void;
  onClearFilters: () => void;
  columns: TableColumn[];
  onToggleColumn: (columnId: string) => void;
  onResetColumns?: () => void;
}

export default function SearchFilterBar({
  searchQuery,
  hasActiveFilters,
  totalPrompts,
  filteredCount,
  onSearchChange,
  onClearFilters,
  columns,
  onToggleColumn,
  onResetColumns,
}: SearchFilterBarProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 p-4">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Icons.search size={20} className="text-secondary" />
            </div>
            <input
              type="text"
              placeholder="Search by title, tags, or content..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent font-body text-primary placeholder-secondary/50"
            />
          </div>
        </div>



        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center justify-center gap-2 px-4 py-2.5 border border-secondary/20 text-secondary rounded-lg font-semibold hover:bg-secondary/10 transition-all whitespace-nowrap"
          >
            <Icons.close size={20} />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Results Count and Columns Selector */}
      <div className="mt-4 pt-4 border-t border-primary/10 flex items-center justify-between">
        <p className="text-sm text-secondary font-body">
          Showing <span className="font-semibold text-primary">{filteredCount}</span> of{' '}
          <span className="font-semibold text-primary">{totalPrompts}</span> prompts
        </p>
        <TableColumnSelector columns={columns} onToggle={onToggleColumn} onReset={onResetColumns} />
      </div>
    </div>
  );
}
