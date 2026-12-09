import { Icons } from '@/config/icons';
import { OfferPlan } from '@/lib/types/offer-plan.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface PlanHeaderProps {
  plan: OfferPlan;
}

export default function PlanHeader({ plan }: PlanHeaderProps) {
  const getStatusBadgeColor = () => {
    switch (plan.status) {
      case 'active': return 'bg-accent text-primary';
      default: return 'bg-secondary/20 text-secondary';
    }
  };

  const statusColor = getStatusBadgeColor();

  return (
    <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
      <div className="flex items-center gap-6">
        {/* Plan Icon / Image */}
        <div className="w-32 h-32 rounded-lg bg-accent/20 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
          {getImageUrl(plan.bgImage) ? (
            <img src={getImageUrl(plan.bgImage)!} alt={plan.name} className="w-full h-full object-cover" />
          ) : (
            <Icons.zap size={64} className="text-accent" />
          )}
        </div>

        {/* Plan Basic Info */}
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-primary font-heading mb-2">{plan.name}</h2>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-4xl font-bold text-accent font-body">
              ₹ {plan.price}
            </span>
            {plan.originalPrice && (
              <span className="text-lg text-secondary line-through font-body ml-2">
                ₹ {plan.originalPrice}
              </span>
            )}
            <span className="text-lg text-secondary font-body ml-2">/ one-time</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}
            >
              <Icons.check size={16} className="mr-2" />
              <span className="capitalize">{plan.status}</span>
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-secondary/20 text-primary">
              <Icons.file size={16} className="mr-2" />
              Order: {plan.order}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent/20 text-primary">
              <Icons.zap size={16} className="mr-2" />
              {plan.promptLimit} prompts
            </span>
            {plan.googleProductId && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary">
                <Icons.globe size={16} className="mr-2" />
                {plan.googleProductId}
              </span>
            )}
            {plan.badgeText && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent text-white">
                <Icons.tag size={16} className="mr-2" />
                {plan.badgeText}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
