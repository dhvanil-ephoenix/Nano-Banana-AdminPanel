import { Icons } from '@/config/icons';

interface TrashEmptyStateProps {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export default function TrashEmptyState({ hasActiveFilters, onClearFilters }: TrashEmptyStateProps) {
  if (hasActiveFilters) {
    return (
      <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
        <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4">
          <Icons.search size={32} className="text-secondary" />
        </div>
        <h3 className="text-xl font-bold text-primary font-heading mb-2">
          No deleted featured prompts found
        </h3>
        <p className="text-secondary font-body mb-6 max-w-md mx-auto">
          We couldn't find any deleted featured prompts matching your search criteria. Try adjusting your filters.
        </p>
        <button
          onClick={onClearFilters}
          className="px-6 py-2 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
        >
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
      <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <Icons.trash size={32} className="text-accent" />
      </div>
      <h3 className="text-xl font-bold text-primary font-heading mb-2">
        Trash is empty
      </h3>
      <p className="text-secondary font-body mb-6 max-w-md mx-auto">
        There are no deleted featured prompts in the trash.
      </p>
    </div>
  );
}
