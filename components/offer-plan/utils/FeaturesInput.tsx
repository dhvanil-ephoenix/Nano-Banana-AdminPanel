import { Icons } from '@/config/icons';

interface FeaturesInputProps {
  features: string[];
  newFeature: string;
  onNewFeatureChange: (value: string) => void;
  onAddFeature: () => void;
  onRemoveFeature: (index: number) => void;
}

export default function FeaturesInput({
  features,
  newFeature,
  onNewFeatureChange,
  onAddFeature,
  onRemoveFeature,
}: FeaturesInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onAddFeature();
    }
  };

  return (
    <div>
      <label className="block text-sm font-semibold text-primary mb-2 font-body">
        Features <span className="text-secondary/50">(Optional)</span>
      </label>
      <p className="text-xs text-secondary/60 mb-2 font-body">
        Example: <span className="font-mono text-secondary/80">High Quality, Fast Generation</span>
      </p>
      <div className="flex gap-2">
        <input
          type="text"
          value={newFeature}
          onChange={(e) => onNewFeatureChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          placeholder="Enter features (comma separated) and press Enter or click Add"
        />
        <button
          type="button"
          onClick={onAddFeature}
          className="px-6 py-3 bg-secondary text-white rounded-lg font-semibold hover:bg-secondary/90 transition-all"
        >
          Add Feature
        </button>
      </div>

      {features.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {features.map((feature, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-accent/10 text-accent border border-accent/20 shadow-sm transition-all hover:bg-accent/20 hover:border-accent/30"
            >
              {feature}
              <button
                type="button"
                onClick={() => onRemoveFeature(index)}
                className="hover:text-accent/70 transition-colors ml-1 focus:outline-none"
              >
                <Icons.close size={14} className="stroke-[3]" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
