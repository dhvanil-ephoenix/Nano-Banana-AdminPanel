import { Icons } from '@/config/icons';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';

interface FeaturedPromptModelSectionProps {
  prompt: FeaturedPrompt;
}

export default function FeaturedPromptModelSection({ prompt }: FeaturedPromptModelSectionProps) {
  const hasPreferredModel = prompt.preferredModel?.provider && prompt.preferredModel?.model;
  const preferredModel = prompt.preferredModel;

  return (
    <div className="mt-8">
      <h4 className="text-lg font-bold text-primary font-heading mb-4">
        Preferred AI Model
      </h4>
      <div className="bg-background rounded-lg p-6 border border-primary/10">
        {hasPreferredModel && preferredModel ? (
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.cpu size={24} className="text-accent" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-accent/20 text-accent">
                  <Icons.zap size={12} className="mr-1" />
                  Model - {preferredModel.provider}
                </span>
              </div>
              <p className="text-base font-semibold text-primary font-body">
                {getProviderLabel(preferredModel.provider)} - {getModelLabel(preferredModel.provider, preferredModel.model)}
              </p>
              <p className="text-sm text-secondary font-body mt-1">
                This prompt will use this specific model for image generation. If it fails, the system will fall back to app settings.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.appSettings size={24} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  <Icons.check size={12} className="mr-1" />
                  Using Default
                </span>
              </div>
              <p className="text-base font-semibold text-primary font-body">
                App Settings Default Model
              </p>
              <p className="text-sm text-secondary font-body mt-1">
                This prompt will use the default model configured in app settings, with automatic fallback to the fallback sequence if needed.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
