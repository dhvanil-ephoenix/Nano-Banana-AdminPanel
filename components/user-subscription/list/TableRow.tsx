import { Icons } from '@/config/icons';
import { UserSubscription } from '@/lib/types/user-subscription.types';
import { Timestamp } from 'firebase/firestore';

interface TableRowProps {
  subscription: UserSubscription;
  index: number;
  getUserName: (userId: string) => string;
  getPlanName: (planId: string) => string;
  formatTimestamp: (timestamp: Timestamp) => string;
  isExpired: (endDate: Timestamp) => boolean;
  onDelete: (subscription: UserSubscription) => void;
  onToggleActive: (subscriptionId: string, isActive: boolean) => Promise<void>;
}

export default function TableRow({
  subscription,
  index,
  getUserName,
  getPlanName,
  formatTimestamp,
  isExpired,
  onDelete,
  onToggleActive,
}: TableRowProps) {
  const expired = isExpired(subscription.endDate);

  return (
    <tr
      className={`transition-colors ${
        index % 2 === 0
          ? 'bg-white hover:bg-background/50'
          : 'bg-background hover:bg-background-200'
      }`}
    >
      <td className="px-6 py-4">
        <div>
          <p className="font-semibold text-primary">
            {getUserName(subscription.userId)}
          </p>
          <p className="text-xs text-secondary font-mono">
            {subscription.userId}
          </p>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-primary font-medium">
        {getPlanName(subscription.planId)}
      </td>
      <td className="px-6 py-4 text-sm text-primary">
        {formatTimestamp(subscription.startDate)}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-primary">
            {formatTimestamp(subscription.endDate)}
          </span>
          {expired && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-secondary/20 text-secondary">
              Expired
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-primary capitalize">
          {subscription.paymentMethod}
        </span>
      </td>
      <td className="px-6 py-4">
        <button
          onClick={() => onToggleActive(subscription.id, subscription.isActive)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${
            subscription.isActive ? 'bg-accent' : 'bg-secondary/30'
          }`}
          title={subscription.isActive ? 'Active' : 'Inactive'}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              subscription.isActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </td>
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onDelete(subscription)}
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
