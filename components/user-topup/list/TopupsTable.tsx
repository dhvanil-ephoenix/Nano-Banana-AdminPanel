import { Icons } from '@/config/icons';
import { UserTopup } from '@/lib/types/user-topup.types';
import SortableHeader from './SortableHeader';
import TableRow from './TableRow';

interface TopupsTableProps {
  topups: UserTopup[];
  sortField: string;
  sortOrder: 'asc' | 'desc';
  getUserName: (userId: string) => string;
  getPlanName: (planId: string) => string;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: string) => void;
  onDelete: (topup: UserTopup) => void;
  onToggleActive: (topupId: string, isActive: boolean) => Promise<void>;
}

export default function TopupsTable({
  topups,
  sortField,
  sortOrder,
  getUserName,
  getPlanName,
  formatTimestamp,
  onSort,
  onDelete,
  onToggleActive,
}: TopupsTableProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="userId"
                  label="User"
                  sortField={sortField}
                  sortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="planId"
                  label="Plan"
                  sortField={sortField}
                  sortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="purchaseDate"
                  label="Purchase Date"
                  sortField={sortField}
                  sortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="paymentMethod"
                  label="Payment Method"
                  sortField={sortField}
                  sortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Transaction ID
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Status
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-primary font-body">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {topups.map((topup, index) => (
              <TableRow
                key={topup.id}
                topup={topup}
                index={index}
                getUserName={getUserName}
                getPlanName={getPlanName}
                formatTimestamp={formatTimestamp}
                onDelete={onDelete}
                onToggleActive={onToggleActive}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
