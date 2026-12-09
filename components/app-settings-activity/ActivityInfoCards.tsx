import { Icons } from '@/config/icons';

interface ActivityInfoCardsProps {
  adminId: string;
  activityId: string;
  timestamp: any;
  changesCount: number;
  formatTimestamp: (timestamp: any) => string;
}

export default function ActivityInfoCards({
  adminId,
  activityId,
  timestamp,
  changesCount,
  formatTimestamp,
}: ActivityInfoCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.user size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Admin ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {adminId}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.info size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Activity ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {activityId}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.clock size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Timestamp</p>
            <p className="text-base font-semibold text-primary font-body">
              {formatTimestamp(timestamp)}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.edit size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Total Changes</p>
            <p className="text-base font-semibold text-primary font-body">
              {changesCount} field{changesCount > 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
