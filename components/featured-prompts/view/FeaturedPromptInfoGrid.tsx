import { Icons } from '@/config/icons';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';

interface FeaturedPromptInfoGridProps {
  prompt: FeaturedPrompt;
  creatorName: string;
  creatorPhoto: string;
  updaterName: string;
  updaterPhoto: string;
}

export default function FeaturedPromptInfoGrid({
  prompt,
  creatorName,
  creatorPhoto,
  updaterName,
  updaterPhoto,
}: FeaturedPromptInfoGridProps) {
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return null;
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return null;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Title */}
      {!prompt.isCategory && (
        <div className="bg-background rounded-lg p-4 border border-primary/10 md:col-span-2">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.file size={20} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-secondary font-body mb-1">Title</p>
              <p className="text-lg font-bold text-primary font-body">
                {prompt.title || 'Untitled'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Prompt ID */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.file size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Prompt ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {prompt.id}
            </p>
          </div>
        </div>
      </div>

      {/* Order */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.list size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Display Order</p>
            <p className="text-base font-semibold text-primary font-body">
              {prompt.order ?? 0}
            </p>
          </div>
        </div>
      </div>      {/* Active Status */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            prompt.isActive !== false ? 'bg-accent/20' : 'bg-secondary/20'
          }`}>
            {prompt.isActive !== false ? (
              <Icons.check size={20} className="text-accent" />
            ) : (
              <Icons.close size={20} className="text-secondary" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Active Status</p>
            <p className="text-base font-semibold text-primary font-body">
              {prompt.isActive !== false ? 'Active' : 'Inactive'}
            </p>
          </div>
        </div>
      </div>

      {/* Likes */}
      {!prompt.isCategory && (
        <div className="bg-background rounded-lg p-4 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.check size={20} className="text-secondary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-secondary font-body mb-1">Total Likes</p>
              <p className="text-base font-semibold text-primary font-body">
                {prompt.likesCount || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Saves */}
      {!prompt.isCategory && (
        <div className="bg-background rounded-lg p-4 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.bookmark size={20} className="text-accent" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-secondary font-body mb-1">Total Saves</p>
              <p className="text-base font-semibold text-primary font-body">
                {prompt.savesCount || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.search size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Search Count</p>
            <p className="text-base font-semibold text-primary font-body">
              {prompt.searchCount}
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Mode */}
      {!prompt.isCategory && (
        <div className="bg-background rounded-lg p-4 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.images size={20} className="text-secondary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-secondary font-body mb-1">Comparison Mode</p>
              <p className="text-base font-semibold text-primary font-body">
                {prompt.enableComparison ? 'Enabled' : 'Disabled'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Image Requirement */}
      {!prompt.isCategory && (
        <div className="bg-background rounded-lg p-4 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Icons.images size={20} className="text-secondary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-secondary font-body mb-1">Image Requirement</p>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${
                    (prompt.imageRequirement ?? 0) === -1
                      ? 'bg-secondary/20 text-secondary'
                      : (prompt.imageRequirement ?? 0) === 0
                      ? 'bg-accent/20 text-primary'
                      : 'bg-accent/30 text-primary'
                  }`}
                >
                  {(prompt.imageRequirement ?? 0) === -1
                    ? 'No Images Required'
                    : (prompt.imageRequirement ?? 0) === 0
                    ? 'Optional'
                    : `${prompt.imageRequirement} Image${prompt.imageRequirement > 1 ? 's' : ''} Required`}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Created By */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            {creatorPhoto ? (
              <img
                src={creatorPhoto}
                alt={creatorName}
                className="w-10 h-10 rounded-lg object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = 'flex';
                }}
              />
            ) : null}
            <div 
              className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center"
              style={{ display: creatorPhoto ? 'none' : 'flex' }}
            >
              <Icons.users size={20} className="text-accent" />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Created By</p>
            <p className="text-base font-semibold text-primary font-body">
              {creatorName}
            </p>
            {prompt.createdAt && (
              <p className="text-xs text-secondary font-body mt-1">
                {formatTimestamp(prompt.createdAt)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Updated By */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            {prompt.updatedBy && updaterPhoto ? (
              <img
                src={updaterPhoto}
                alt={updaterName}
                className="w-10 h-10 rounded-lg object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = 'flex';
                }}
              />
            ) : null}
            <div 
              className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center"
              style={{ display: (prompt.updatedBy && updaterPhoto) ? 'none' : 'flex' }}
            >
              <Icons.users size={20} className="text-secondary" />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Updated By</p>
            {prompt.updatedBy ? (
              <>
                <p className="text-base font-semibold text-primary font-body">
                  {updaterName}
                </p>
                {prompt.updatedAt && (
                  <p className="text-xs text-secondary font-body mt-1">
                    {formatTimestamp(prompt.updatedAt)}
                  </p>
                )}
              </>
            ) : (
              <p className="text-base text-secondary font-body italic">
                Not updated yet
              </p>
            )}
          </div>
        </div>
      </div>

      {/* isDeleted */}
      <div className="bg-background rounded-lg p-4 border border-primary/10 md:col-span-2">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.trash size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Prompt Status</p>
            <p className="text-base font-semibold text-primary font-body">
              {prompt.isDeleted ? 'Deleted' : 'Active'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
