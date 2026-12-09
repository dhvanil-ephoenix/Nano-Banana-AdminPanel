import { Icons } from '@/config/icons';

interface TrashSearchFilterBarProps {
    searchQuery: string;
    debouncedSearchQuery: string;
    hasActiveFilters: boolean;
    totalGroups: number;
    filteredCount: number;
    onSearchChange: (query: string) => void;
    onClearFilters: () => void;
}

export default function TrashSearchFilterBar({
    searchQuery,
    debouncedSearchQuery,
    hasActiveFilters,
    totalGroups,
    filteredCount,
    onSearchChange,
    onClearFilters,
}: TrashSearchFilterBarProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 p-4 font-body">
            <div className="flex flex-col md:flex-row gap-4">
                {/* Search Input */}
                <div className="flex-1">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Icons.search size={20} className="text-secondary" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name or description..."
                            value={searchQuery}
                            onChange={(e) => onSearchChange(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-primary placeholder-secondary/50"
                        />
                        {searchQuery && searchQuery !== debouncedSearchQuery && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-accent"></div>
                            </div>
                        )}
                    </div>
                </div>



                {/* Clear Filters Button */}
                {hasActiveFilters && (
                    <button
                        onClick={onClearFilters}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 border border-secondary/20 text-secondary rounded-lg font-semibold hover:bg-secondary/10 transition-all whitespace-nowrap cursor-pointer"
                    >
                        <Icons.close size={20} />
                        <span>Clear</span>
                    </button>
                )}
            </div>

            {/* Results Count */}
            <div className="mt-4 pt-4 border-t border-primary/10">
                <p className="text-sm text-secondary">
                    Showing <span className="font-semibold text-primary">{filteredCount}</span> of{' '}
                    <span className="font-semibold text-primary">{totalGroups}</span> deleted groups
                </p>
            </div>
        </div>
    );
}
