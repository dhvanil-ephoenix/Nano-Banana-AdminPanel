import { Icons } from '@/config/icons';

interface EmptyStateProps {
  type: 'no-results' | 'no-data';
  onClearFilters?: () => void;
  onAddPrompt?: () => void;
}

export default function EmptyState({ type, onClearFilters, onAddPrompt }: EmptyStateProps) {
  if (type === 'no-results') {
    return (
      <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
        <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4">
          <Icons.search size={32} className="text-secondary" />
        </div>
        <h3 className="text-xl font-bold text-primary font-heading mb-2">
          No featured prompts found
        </h3>
        <p className="text-secondary font-body mb-6 max-w-md mx-auto">
          We couldn't find any featured prompts matching your search and filter criteria. Try adjusting your filters.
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
        <Icons.wand size={32} className="text-accent" />
      </div>
      <h3 className="text-xl font-bold text-primary font-heading mb-2">
        No featured prompts yet
      </h3>
      <p className="text-secondary font-body mb-6 max-w-md mx-auto">
        Your featured prompt library is empty. Start by adding your first featured prompt to display them in the app.
      </p>
      <button
        onClick={onAddPrompt}
        className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all mx-auto"
      >
        <Icons.plus size={20} />
        <span>Add Featured Prompt</span>
      </button>
    </div>
  );
}
