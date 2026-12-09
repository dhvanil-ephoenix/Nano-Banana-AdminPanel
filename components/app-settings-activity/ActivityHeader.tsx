import { Icons } from '@/config/icons';

interface ActivityHeaderProps {
  adminName: string;
  adminEmail: string;
  changesCount: number;
  timestamp: any;
  formatTimestamp: (timestamp: any) => string;
}

export default function ActivityHeader({
  adminName,
  adminEmail,
  changesCount,
  timestamp,
  formatTimestamp,
}: ActivityHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
      <div className="flex items-center gap-6">
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-primary font-heading mb-2">
            {adminName}
          </h2>
          <p className="text-lg text-secondary font-body mb-3">
            {adminEmail}
          </p>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent/20 text-accent">
              <Icons.edit size={16} className="mr-2" />
              {changesCount} field{changesCount > 1 ? 's' : ''} changed
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-secondary/20 text-secondary">
              <Icons.clock size={16} className="mr-2" />
              {formatTimestamp(timestamp)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
