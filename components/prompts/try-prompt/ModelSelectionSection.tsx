import { Icons } from '@/config/icons';
import { ALL_MODELS, getAllProviders, getProviderLabel, getModelLabel } from '@/lib/constants/models';

interface ModelSelectionSectionProps {
  selectedModels: string[];
  isTesting: boolean;
  onToggleModel: (modelKey: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onStartTesting: () => void;
  disabledReason?: string;
}

export default function ModelSelectionSection({
  selectedModels,
  isTesting,
  onToggleModel,
  onSelectAll,
  onDeselectAll,
  onStartTesting,
  disabledReason,
}: ModelSelectionSectionProps) {
  const providers = getAllProviders();

  return (
    <div className="mt-8">
      {/* Section Header with Icon Box and Action Buttons */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
            <Icons.cpu size={20} className="text-accent" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-primary font-heading">
              Select Models to Test
            </h3>
            <p className="text-sm text-secondary font-body">
              Choose which AI models you want to test with your prompt
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={onSelectAll}
            disabled={isTesting}
            className="px-6 py-3 text-sm font-medium text-secondary bg-secondary/10 hover:bg-secondary/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-secondary/20 cursor-pointer"
          >
            Select All
          </button>
          <button
            onClick={onDeselectAll}
            disabled={isTesting}
            className="px-6 py-3 text-sm font-medium text-secondary bg-secondary/10 hover:bg-secondary/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-secondary/20 cursor-pointer"
          >
            Deselect All
          </button>
          <button
            onClick={onStartTesting}
            disabled={isTesting || selectedModels.length === 0 || !!disabledReason}
            className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            title={disabledReason || ''}
          >
            {isTesting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span>Testing...</span>
              </>
            ) : (
              <>
                <Icons.zap size={20} />
                <span>Start Testing ({selectedModels.length})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Show disabled reason if provided */}
      {disabledReason && (
        <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Icons.alert size={16} className="text-orange-500 flex-shrink-0" />
            <p className="text-sm text-orange-700 font-body">{disabledReason}</p>
          </div>
        </div>
      )}

      {/* Dynamically render provider sections */}
      {providers.map((provider, index) => {
        const providerModels = ALL_MODELS.filter((m) => m.provider === provider);

        if (providerModels.length === 0) return null;

        return (
          <div key={provider} className={index < providers.length - 1 ? 'mb-6' : ''}>
            {/* Provider Label */}

            <div className="flex items-center gap-2 mb-4">
              <Icons.zap size={18} className="text-accent" />
              <label className="block text-md font-semibold text-primary font-body">
                {getProviderLabel(provider)}
              </label>
            </div>

            {/* Model Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {providerModels.map((model) => {
                const modelKey = `${model.provider}-${model.model}`;
                const isSelected = selectedModels.includes(modelKey);

                return (
                  <button
                    key={modelKey}
                    type="button"
                    onClick={() => onToggleModel(modelKey)}
                    disabled={isTesting}
                    className={`p-4 rounded-lg border-2 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${isSelected
                      ? 'border-accent bg-accent/10'
                      : 'border-primary/10 bg-white hover:border-accent/50'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${isSelected
                        ? 'border-accent bg-accent'
                        : 'border-primary/30 bg-white'
                        }`}>
                        {isSelected && <Icons.check size={14} className="text-white" />}
                      </div>
                      <p className="text-sm font-semibold text-primary font-body">
                        {getModelLabel(model.provider, model.model)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
