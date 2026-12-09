import { Icons } from '@/config/icons';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface FeaturedPromptImageSectionProps {
  prompt: FeaturedPrompt;
}

export default function FeaturedPromptImageSection({ prompt }: FeaturedPromptImageSectionProps) {
  const imageUrl = getImageUrl(prompt.image);
  if (!imageUrl) {
    return null;
  }

  return (
    <div className="mt-6">
      <h3 className="text-xl font-bold text-primary font-heading mb-4">
        Generated Image
      </h3>
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.images size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-2">Image URL</p>
            <p className="text-sm text-primary font-body break-all mb-3">
              {imageUrl}
            </p>
            <a
              href={imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium transition-colors"
            >
              <Icons.globe size={16} />
              Open in new tab
            </a>
          </div>
        </div>
      </div>

      {prompt.enableComparison && prompt.image2 && (
        <div className="bg-background rounded-lg p-4 border border-primary/10 mt-4">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.images size={20} className="text-secondary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-secondary font-body mb-2">Second Image URL</p>
              <p className="text-sm text-primary font-body break-all mb-3">
                {getImageUrl(prompt.image2)}
              </p>
              <a
                href={getImageUrl(prompt.image2)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-accent hover:text-accent/80 font-medium transition-colors"
              >
                <Icons.globe size={16} />
                Open in new tab
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
