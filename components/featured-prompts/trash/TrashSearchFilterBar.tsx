import { Icons } from '@/config/icons';

interface TrashSearchFilterBarProps {
  searchQuery: string;
  hasActiveFilters: boolean;
  totalPrompts: number;
  filteredCount: number;
  onSearchChange: (query: string) => void;
  onClearFilters: () => void;
}

export default function TrashSearchFilterBar({
  searchQuery,
  hasActiveFilters,
  totalPrompts,
  filteredCount,
  onSearchChange,
  onClearFilters,
}: TrashSearchFilterBarProps) {
  return (
    <div className="bg-white p-4 rounded-lg border border-primary/10 flex flex-col md:flex-row gap-4 items-center justify-between">
      <div className="flex-1 w-full relative">
        <Icons.search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={20} />
        <input
          type="text"
          placeholder="Search by title or prompt text..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent bg-background"
        />
      </div>

      <div className="flex flex-wrap md:flex-nowrap items-center gap-3 w-full md:w-auto">
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-secondary hover:text-primary transition-colors bg-background border border-primary/10 rounded-lg hover:bg-primary/5"
            title="Clear all filters"
          >
            <Icons.x size={16} />
            <span className="hidden sm:inline">Clear</span>
          </button>
        )}

        <div className="text-sm text-secondary bg-background px-3 py-2 rounded-lg border border-primary/10 whitespace-nowrap">
          Showing <span className="font-semibold text-primary">{filteredCount}</span> of <span className="font-semibold text-primary">{totalPrompts}</span>
        </div>
      </div>
    </div>
  );
}
