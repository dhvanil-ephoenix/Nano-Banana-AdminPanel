import { OfferPlan } from '@/lib/types/offer-plan.types';
import { Icons } from '@/config/icons';
import UserCell from '@/components/prompts/list/UserCell';
import { getImageUrl } from '@/lib/utils/image.utils';

interface TableRowProps {
  plan: OfferPlan;
  userCache: Record<string, any>;
  onView: (plan: OfferPlan) => void;
  onEdit: (plan: OfferPlan) => void;
  onDelete: (plan: OfferPlan) => void;
  formatTimestamp: (timestamp: any) => string | null;
}

export default function TableRow({
  plan,
  userCache,
  onView,
  onEdit,
  onDelete,
  formatTimestamp,
}: TableRowProps) {
  const getStatusBadge = () => {
    switch (plan.status) {
      case 'active':
        return <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">Active</span>;
      case 'draft':
      default:
        return <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">Draft</span>;
    }
  };

  return (
    <tr
      className={`transition-colors border-b border-primary/5`}
    >
      <td className="px-6 py-4">
        <span className="inline-flex items-center text-sm font-bold text-primary">
          {plan.order}
        </span>
      </td>

      <td className="px-6 py-4">
        {getImageUrl(plan.bgImage) ? (
          <img
            src={getImageUrl(plan.bgImage)}
            alt="Offer background"
            className="w-16 h-12 rounded-lg object-cover border border-primary/10"
            onError={(e) => {
              e.currentTarget.src = '';
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-16 h-12 rounded-lg bg-background border border-primary/10 flex items-center justify-center">
            <Icons.image size={20} className="text-secondary/50" />
          </div>
        )}
      </td>
      
      <td className="px-6 py-4">
        <div className="flex flex-col gap-1 max-w-[150px]">
          <span className="font-semibold text-primary text-sm line-clamp-1">{plan.name}</span>
          {plan.badgeText && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-accent text-white w-fit truncate mt-0.5">
              {plan.badgeText}
            </span>
          )}
        </div>
      </td>

      <td className="px-6 py-4">
        <div className="flex flex-col gap-1 max-w-[200px]">
          <span className="font-semibold text-primary text-sm line-clamp-1">{plan.title}</span>
          {plan.subtitle && (
            <span className="text-xs text-secondary line-clamp-1">{plan.subtitle}</span>
          )}
        </div>
      </td>

      <td className="px-6 py-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary text-sm">₹{plan.price}</span>
            {plan.originalPrice && (
              <span className="text-xs text-secondary line-through">₹{plan.originalPrice}</span>
            )}
          </div>
          <span className="text-xs text-secondary flex items-center gap-1">
            <Icons.image size={12} />
            {plan.promptLimit} Images
          </span>
          <span className="text-[10px] text-secondary flex items-center gap-1">
            <Icons.list size={10} />
            {plan.features?.length || 0} Features
          </span>
        </div>
      </td>

      <td className="px-6 py-4">
        <div className="flex flex-col gap-2 items-start">
          {getStatusBadge()}
          {(plan.timeLimit !== undefined) && (
            <span className="text-[10px] text-secondary flex items-center gap-1" title="Time Limit">
              Limit: {plan.timeLimit}h
            </span>
          )}
          {(plan.showAfter !== undefined) && (
            <span className="text-[10px] text-secondary flex items-center gap-1" title="Show After">
              Show After: {plan.showAfter}
            </span>
          )}
        </div>
      </td>

      <td className="px-6 py-4 text-sm text-primary">
        <UserCell
          user={userCache[plan.createdBy]}
          timestamp={plan.createdAt}
          formatTimestamp={formatTimestamp}
        />
      </td>

      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onView(plan)}
            className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
            title="View"
          >
            <Icons.eye size={18} />
          </button>
          <button
            onClick={() => onEdit(plan)}
            className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
            title="Edit"
          >
            <Icons.edit size={18} />
          </button>
          <button
            onClick={() => onDelete(plan)}
            className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
            title="Delete"
          >
            <Icons.trash size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}
