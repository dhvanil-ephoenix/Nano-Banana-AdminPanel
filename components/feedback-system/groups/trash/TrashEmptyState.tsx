import { Icons } from '@/config/icons';

interface TrashEmptyStateProps {
    hasActiveFilters: boolean;
    onClearFilters: () => void;
}

export default function TrashEmptyState({
    hasActiveFilters,
    onClearFilters,
}: TrashEmptyStateProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 p-16 text-center font-body">
            <div className="bg-background w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Icons.trash size={40} className="text-secondary/40" />
            </div>
            <h3 className="text-2xl font-bold text-primary font-heading">
                {hasActiveFilters ? 'No results found' : 'Trash is empty'}
            </h3>
            <p className="text-secondary mt-2 max-w-md mx-auto">
                {hasActiveFilters
                    ? 'Adjust your search or filters to find what you’re looking for.'
                    : 'Wait for deleted groups to appear here or check your active groups list.'}
            </p>
            {hasActiveFilters && (
                <button
                    onClick={onClearFilters}
                    className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all cursor-pointer"
                >
                    <Icons.rotateCcw size={18} />
                    <span>Clear All Filters</span>
                </button>
            )}
        </div>
    );
}
