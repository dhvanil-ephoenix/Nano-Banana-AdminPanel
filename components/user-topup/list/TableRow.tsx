import { Icons } from '@/config/icons';
import { UserTopup } from '@/lib/types/user-topup.types';

interface TableRowProps {
  topup: UserTopup;
  index: number;
  getUserName: (userId: string) => string;
  getPlanName: (planId: string) => string;
  formatTimestamp: (timestamp: any) => string | null;
  onDelete: (topup: UserTopup) => void;
  onToggleActive: (topupId: string, isActive: boolean) => Promise<void>;
}

export default function TableRow({
  topup,
  index,
  getUserName,
  getPlanName,
  formatTimestamp,
  onDelete,
  onToggleActive,
}: TableRowProps) {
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
          <p className="font-semibold text-primary">{getUserName(topup.userId)}</p>
          <p className="text-xs text-secondary font-mono">{topup.userId}</p>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-primary font-medium">
        {getPlanName(topup.planId)}
      </td>
      <td className="px-6 py-4 text-sm text-primary">
        {formatTimestamp(topup.purchaseDate) || '—'}
      </td>
      <td className="px-6 py-4">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-primary capitalize">
          {topup.paymentMethod}
        </span>
      </td>
      <td className="px-6 py-4">
        <p className="text-xs text-secondary font-mono truncate max-w-[160px]" title={topup.transactionId}>
          {topup.transactionId}
        </p>
      </td>
      <td className="px-6 py-4">
        <button
          onClick={() => onToggleActive(topup.id, topup.isActive)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${
            topup.isActive ? 'bg-accent' : 'bg-secondary/30'
          }`}
          title={topup.isActive ? 'Active' : 'Inactive'}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              topup.isActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </td>
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onDelete(topup)}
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
