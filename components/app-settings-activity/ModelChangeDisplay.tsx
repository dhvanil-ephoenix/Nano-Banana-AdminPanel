import { Icons } from '@/config/icons';

interface ModelChangeDisplayProps {
  oldValue: any;
  newValue: any;
}

export default function ModelChangeDisplay({ oldValue, newValue }: ModelChangeDisplayProps) {
  try {
    // Parse model configuration
    const parseModel = (value: any) => {
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return null;
        }
      }
      return value;
    };

    const oldModel = parseModel(oldValue);
    const newModel = parseModel(newValue);

    // Check if it's a model config object
    const isModelConfig = (val: any) => val && typeof val === 'object' && 'provider' in val && 'model' in val;

    if (!isModelConfig(oldModel) || !isModelConfig(newModel)) {
      return null;
    }

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-4 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.arrowLeft size={16} className="text-secondary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-secondary font-body mb-2">Previous Value</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-secondary">Provider:</span>
                  <span className="text-sm text-primary font-body">{oldModel.provider || '(empty)'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-secondary">Model:</span>
                  <span className="text-sm text-primary font-body">{oldModel.model || '(empty)'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.arrowRight size={16} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-secondary font-body mb-2">New Value</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-secondary">Provider:</span>
                  <span className="text-sm text-accent font-body font-semibold">{newModel.provider || '(empty)'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-secondary">Model:</span>
                  <span className="text-sm text-accent font-body font-semibold">{newModel.model || '(empty)'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error rendering model change:', error);
    return null;
  }
}
