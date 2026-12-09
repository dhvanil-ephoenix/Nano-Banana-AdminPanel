import { Icons } from '@/config/icons';
import { ModelConfig } from '@/lib/types/app-settings.types';

interface FallbackSequenceDisplayProps {
  oldValue: any;
  newValue: any;
}

interface ModelWithOrder {
  key: string;
  model: ModelConfig;
  order: number;
}

export default function FallbackSequenceDisplay({ oldValue, newValue }: FallbackSequenceDisplayProps) {
  try {
    // Parse sequences
    const parseSequence = (value: any): ModelConfig[] => {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return [];
        }
      }
      return Array.isArray(value) ? value : [];
    };

    const oldSequence = parseSequence(oldValue);
    const newSequence = parseSequence(newValue);

    // Create unique keys for comparison
    const getModelKey = (model: ModelConfig): string => `${model.provider}-${model.model}`;
    
    const oldKeys: ModelWithOrder[] = oldSequence.map((m: ModelConfig, idx: number) => ({ key: getModelKey(m), model: m, order: idx }));
    const newKeys: ModelWithOrder[] = newSequence.map((m: ModelConfig, idx: number) => ({ key: getModelKey(m), model: m, order: idx }));

    const oldKeySet = new Set(oldKeys.map((k: ModelWithOrder) => k.key));
    const newKeySet = new Set(newKeys.map((k: ModelWithOrder) => k.key));

    const added = newKeys.filter((k: ModelWithOrder) => !oldKeySet.has(k.key));
    const removed = oldKeys.filter((k: ModelWithOrder) => !newKeySet.has(k.key));
    const kept = newKeys.filter((k: ModelWithOrder) => oldKeySet.has(k.key));

    return (
      <div className="space-y-6">
        {/* Summary */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center gap-3">
            <Icons.info size={20} className="text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-primary font-body">
                Fallback Sequence Changes Summary
              </p>
              <p className="text-xs text-secondary font-body mt-1">
                {oldSequence.length} model{oldSequence.length !== 1 ? 's' : ''} → {newSequence.length} model{newSequence.length !== 1 ? 's' : ''}
                {added.length > 0 && ` • ${added.length} added`}
                {removed.length > 0 && ` • ${removed.length} removed`}
                {kept.length > 0 && oldSequence.length > 0 && newSequence.length > 0 && ` • ${kept.length} kept`}
              </p>
            </div>
          </div>
        </div>

        {/* Added Models */}
        {added.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <Icons.plus size={16} className="text-green-600" />
              </div>
              <h5 className="text-base font-semibold text-primary font-body">
                Added Models ({added.length})
              </h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {added.map((item, index) => (
                <div key={`added-${item.key}-${index}`} className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
                      <Icons.cpu size={20} className="text-green-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-primary font-body">
                        {item.model.provider}
                      </p>
                      <p className="text-xs text-secondary font-body">
                        {item.model.model}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs px-2 py-0.5 bg-green-200 text-green-700 rounded-full font-medium">
                      Position {item.order + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Removed Models */}
        {removed.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <Icons.trash size={16} className="text-red-600" />
              </div>
              <h5 className="text-base font-semibold text-primary font-body">
                Removed Models ({removed.length})
              </h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {removed.map((item, index) => (
                <div key={`removed-${item.key}-${index}`} className="bg-red-50 rounded-lg p-4 border border-red-200 opacity-75">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-red-200 rounded-lg flex items-center justify-center">
                      <Icons.cpu size={20} className="text-red-700" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-primary font-body line-through">
                        {item.model.provider}
                      </p>
                      <p className="text-xs text-secondary font-body line-through">
                        {item.model.model}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs px-2 py-0.5 bg-red-200 text-red-700 rounded-full font-medium">
                      Was at position {item.order + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Kept/Reordered Models */}
        {kept.length > 0 && oldSequence.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Icons.refresh size={16} className="text-blue-600" />
              </div>
              <h5 className="text-base font-semibold text-primary font-body">
                Kept Models ({kept.length})
              </h5>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kept.map((item, index) => {
                const oldItem = oldKeys.find((k: ModelWithOrder) => k.key === item.key);
                const orderChanged = oldItem && oldItem.order !== item.order;
                
                return (
                  <div key={`kept-${item.key}-${index}`} className={`rounded-lg p-4 border ${orderChanged ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${orderChanged ? 'bg-blue-200' : 'bg-gray-200'}`}>
                        <Icons.cpu size={20} className={orderChanged ? 'text-blue-700' : 'text-gray-700'} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-primary font-body">
                          {item.model.provider}
                        </p>
                        <p className="text-xs text-secondary font-body">
                          {item.model.model}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {orderChanged ? (
                        <span className="text-xs px-2 py-0.5 bg-blue-200 text-blue-700 rounded-full font-medium">
                          {oldItem!.order + 1} → {item.order + 1}
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full font-medium">
                          Position {item.order + 1}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {oldSequence.length === 0 && newSequence.length === 0 && (
          <div className="text-center py-8 text-secondary">
            <Icons.cpu size={48} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm font-body">No fallback models configured</p>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('Error rendering fallback sequence:', error);
    return null;
  }
}
