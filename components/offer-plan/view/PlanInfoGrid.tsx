import { Icons } from '@/config/icons';
import { OfferPlan } from '@/lib/types/offer-plan.types';

interface PlanInfoGridProps {
  plan: OfferPlan;
  creatorName: string;
  creatorPhoto: string;
  updaterName: string;
  updaterPhoto: string;
  formatTimestamp: (timestamp: any) => string | null;
}

export default function PlanInfoGrid({
  plan,
  creatorName,
  creatorPhoto,
  updaterName,
  updaterPhoto,
  formatTimestamp,
}: PlanInfoGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Plan ID */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.zap size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Plan ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">{plan.id}</p>
          </div>
        </div>
      </div>

      {/* Plan Name */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.file size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Plan Name</p>
            <p className="text-base font-semibold text-primary font-body">{plan.name}</p>
          </div>
        </div>
      </div>

      {/* Display Title */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.fileText size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Display Title</p>
            <p className="text-base font-semibold text-primary font-body">{plan.title || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Display Subtitle */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.fileText size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Display Subtitle</p>
            <p className="text-base font-semibold text-primary font-body">{plan.subtitle || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Button Text */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.list size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Button Text</p>
            <p className="text-base font-semibold text-primary font-body">{plan.buttonText || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Google Product ID */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.globe size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Google Product ID</p>
            <p className="text-base font-semibold text-primary font-body">
              {plan.googleProductId || 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.check size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Status</p>
            <p className="text-base font-semibold text-primary font-body capitalize">
              {plan.status}
            </p>
          </div>
        </div>
      </div>

      {/* Display Order */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.file size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Display Order</p>
            <p className="text-base font-semibold text-primary font-body">{plan.order}</p>
          </div>
        </div>
      </div>

      {/* Time Limit */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.clock size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Time Limit</p>
            <p className="text-base font-semibold text-primary font-body">
              {plan.timeLimit ? `${plan.timeLimit} Hours` : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Show After */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.eye size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Show After</p>
            <p className="text-base font-semibold text-primary font-body">
              {plan.showAfter ?? 'N/A'}
            </p>
          </div>
        </div>
      </div>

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
            <p className="text-base font-semibold text-primary font-body">{creatorName}</p>
            {plan.createdAt && (
              <p className="text-xs text-secondary font-body mt-1">
                {formatTimestamp(plan.createdAt)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Updated By */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            {plan.updatedBy && updaterPhoto ? (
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
              style={{ display: plan.updatedBy && updaterPhoto ? 'none' : 'flex' }}
            >
              <Icons.users size={20} className="text-secondary" />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Updated By</p>
            {plan.updatedBy ? (
              <>
                <p className="text-base font-semibold text-primary font-body">{updaterName}</p>
                {plan.updatedAt && (
                  <p className="text-xs text-secondary font-body mt-1">
                    {formatTimestamp(plan.updatedAt)}
                  </p>
                )}
              </>
            ) : (
              <p className="text-base text-secondary font-body italic">Not updated yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
