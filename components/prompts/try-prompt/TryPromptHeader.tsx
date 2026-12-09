import { Icons } from '@/config/icons';
import { ImageMap } from '@/lib/types/common.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface TryPromptHeaderProps {
  promptText: string;
  title?: string;
  imageUrl?: ImageMap | string;
}

export default function TryPromptHeader({ promptText, title, imageUrl }: TryPromptHeaderProps) {
  // If imageUrl is a string, use it directly. If it's an ImageMap, use getImageUrl.
  const displayUrl = typeof imageUrl === 'string'
    ? imageUrl
    : getImageUrl(imageUrl as ImageMap);

  return (
    <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
      <div className="flex items-start gap-6">
        {/* Prompt Image */}
        {displayUrl && !displayUrl.startsWith('__FILE_SELECTED__') && (
          <div className="relative flex-shrink-0">
            <div className="relative group">
              <img
                src={displayUrl}
                alt="Prompt preview"
                className="w-64 h-64 rounded-lg object-cover border-4 border-white shadow-lg"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = 'flex';
                }}
              />
              <div
                className="w-64 h-64 rounded-lg bg-accent/20 border-4 border-white shadow-lg flex items-center justify-center"
                style={{ display: 'none' }}
              >
                <Icons.images size={64} className="text-accent" />
              </div>
            </div>
          </div>
        )}

        {/* Prompt Basic Info */}
        <div className="flex-1 min-w-0">
          <h2 className="text-3xl font-bold text-primary font-heading mb-2">
            {title || 'Try Prompt'}
          </h2>
          <p className="text-base text-primary font-body mb-6 leading-relaxed">
            {promptText}
          </p>
        </div>
      </div>
    </div>
  );
}
