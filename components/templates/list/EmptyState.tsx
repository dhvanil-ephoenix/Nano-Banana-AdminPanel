import { Icons } from '@/config/icons';

interface EmptyStateProps {
  type: 'no-results' | 'no-data';
  onClearFilters?: () => void;
  onAddTemplate?: () => void;
}

export default function EmptyState({ type, onClearFilters, onAddTemplate }: EmptyStateProps) {
  if (type === 'no-results') {
    return (
      <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center">
            <Icons.search size={32} className="text-secondary" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-primary font-heading mb-2">
              No Results Found
            </h3>
            <p className="text-secondary font-body mb-4">
              No templates match your search criteria
            </p>
            {onClearFilters && (
              <button
                onClick={onClearFilters}
                className="px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center">
          <Icons.bell size={32} className="text-accent" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-primary font-heading mb-2">
            No Templates Yet
          </h3>
          <p className="text-secondary font-body mb-4">
            Create your first notification template to get started
          </p>
          {onAddTemplate && (
            <button
              onClick={onAddTemplate}
              className="px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
            >
              Add Template
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
