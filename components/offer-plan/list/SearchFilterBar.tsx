import { Icons } from '@/config/icons';

interface SearchFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onClearFilters,
  hasActiveFilters,
}: SearchFilterBarProps) {
  return (
    <div className="bg-white p-4 rounded-lg border border-primary/10 flex flex-col sm:flex-row gap-4 mb-6">
      {/* Search Input */}
      <div className="flex-1 relative">
        <Icons.search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />
        <input
          type="text"
          placeholder="Search by plan name or title..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-background border border-primary/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent text-primary font-body text-sm transition-all"
        />
      </div>

      {/* Filters Container */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="px-4 py-2 bg-background border border-primary/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent text-primary font-body text-sm min-w-[140px] cursor-pointer"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="scheduled">Scheduled</option>
          <option value="draft">Draft</option>
          <option value="expired">Expired</option>
        </select>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-2 px-4 py-2 text-red-500 hover:bg-red-50 rounded-lg font-body text-sm whitespace-nowrap transition-colors"
          >
            <Icons.x size={16} />
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
