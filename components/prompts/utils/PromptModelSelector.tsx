'use client';

import { Icons } from '@/config/icons';
import { ModelConfig } from '@/lib/types/app-settings.types';
import {
  MODEL_PROVIDERS,
  getProviderLabel,
  getModelLabel,
  getModelsForProvider
} from '@/lib/constants/models';

interface PromptModelSelectorProps {
  value: ModelConfig | null | undefined;
  onChange: (model: ModelConfig | null) => void;
  disabled?: boolean;
  onTryPrompt?: () => void;
  canTryPrompt?: boolean;
  loading?: boolean;
}

export default function PromptModelSelector({
  value,
  onChange,
  disabled = false,
  onTryPrompt,
  canTryPrompt = false,
  loading = false,
}: PromptModelSelectorProps) {
  const handleProviderChange = (provider: string) => {
    onChange({
      provider,
      model: '',
    });
  };

  const handleModelChange = (model: string) => {
    onChange({
      provider: value?.provider || '',
      model,
    });
  };

  // Guard against a saved provider/model that's no longer in the current
  // AVAILABLE_MODELS catalog (models get renamed/removed over time in
  // lib/constants/models.ts). Without this, a <select> whose value has no
  // matching <option> silently shows blank — even though the saved data is
  // still intact — which reads as "the model got reset" on the edit page.
  const knownProviders = Object.values(MODEL_PROVIDERS) as string[];
  const isKnownProvider = !value?.provider || knownProviders.includes(value.provider);

  const knownModels = value?.provider ? getModelsForProvider(value.provider) : [];
  const isKnownModel = !value?.model || knownModels.some((m) => m.value === value.model);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <label className="block text-sm font-semibold text-primary font-body">
            Preferred AI Model <span className="text-secondary">*</span>
          </label>
          <p className="text-xs text-secondary font-body mt-1">
            Select the AI model to use for this prompt. This model will be used for image generation.
          </p>
        </div>

        {/* Try Prompt Button */}
        {onTryPrompt && (
          <button
            type="button"
            onClick={onTryPrompt}
            disabled={!canTryPrompt || loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-white text-primary rounded-lg font-semibold hover:bg-primary/10 border border-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Icons.eye size={18} />
            <span>Try Prompt</span>
          </button>
        )}
      </div>

      {/* Model Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-white border border-primary/10 rounded-lg">
        {/* Provider Dropdown */}
        <div>
          <label className="block text-xs font-medium text-secondary mb-2 font-body">
            Provider <span className="text-secondary">*</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icons.zap size={18} className="text-accent" />
            </div>
            <select
              value={value?.provider || ''}
              onChange={(e) => handleProviderChange(e.target.value)}
              disabled={disabled}
              required
              className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
            >
              <option value="">Select Provider</option>
              {!isKnownProvider && value?.provider && (
                <option value={value.provider}>
                  {getProviderLabel(value.provider)} (Unavailable)
                </option>
              )}
              {Object.values(MODEL_PROVIDERS).map((provider) => (
                <option key={provider} value={provider}>
                  {getProviderLabel(provider)}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icons.chevronDown size={16} className="text-secondary" />
            </div>
          </div>
        </div>

        {/* Model Dropdown */}
        <div>
          <label className="block text-xs font-medium text-secondary mb-2 font-body">
            Model <span className="text-secondary">*</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icons.cpu size={18} className="text-accent" />
            </div>
            <select
              value={value?.model || ''}
              onChange={(e) => handleModelChange(e.target.value)}
              disabled={disabled || !value?.provider}
              required
              className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
            >
              <option value="">Select Model</option>
              {!isKnownModel && value?.model && (
                <option value={value.model}>
                  {value.model} (Unavailable)
                </option>
              )}
              {knownModels.map((model) => (
                <option key={model.value} value={model.value}>
                  {model.label}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icons.chevronDown size={16} className="text-secondary" />
            </div>
          </div>
        </div>

        {/* Display selected model */}
        {value?.provider && value?.model && (
          <div className="md:col-span-2 p-3 bg-accent/10 border border-accent/20 rounded-lg">
            <p className="text-xs text-secondary font-body">
              <strong>Selected:</strong> {getProviderLabel(value.provider)} - {getModelLabel(value.provider, value.model)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
