import { OfferPlan } from '@/lib/types/offer-plan.types';
import TableRow from './TableRow';
import { User } from '@/lib/types/user.types';

interface OfferPlansTableProps {
  plans: OfferPlan[];
  userCache: Record<string, User>;
  onView: (plan: OfferPlan) => void;
  onEdit: (plan: OfferPlan) => void;
  onDelete: (plan: OfferPlan) => void;
  formatTimestamp: (timestamp: any) => string | null;
}

export default function OfferPlansTable({
  plans,
  userCache,
  onView,
  onEdit,
  onDelete,
  formatTimestamp,
}: OfferPlansTableProps) {
  if (plans.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
        <div className="p-8 text-center text-secondary font-body">
          No offer plans found.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse table-fixed">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              <th className="w-24 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Order</th>
              <th className="w-24 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Image</th>
              <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Name & Badge</th>
              <th className="w-56 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Details</th>
              <th className="w-40 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Price & Limits</th>
              <th className="w-40 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Status & Timing</th>
              <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Created By</th>
              <th className="w-32 px-6 py-4 text-right text-sm font-semibold text-primary font-body">Actions</th>
            </tr>
          </thead>
          <tbody className="font-body text-sm divide-y divide-primary/5">
            {plans.map((plan, index) => (
              <TableRow
                key={plan.id}
                plan={plan}
                userCache={userCache}
                onView={() => onView(plan)}
                onEdit={() => onEdit(plan)}
                onDelete={() => onDelete(plan)}
                formatTimestamp={formatTimestamp}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
