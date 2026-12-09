import { Icons } from '@/config/icons';

interface DashboardErrorMessageProps {
  error: string;
}

export default function DashboardErrorMessage({ error }: DashboardErrorMessageProps) {
  return (
    <div className="bg-secondary/10 border border-secondary rounded-lg p-4">
      <div className="flex items-center gap-2">
        <Icons.alert size={20} className="text-secondary" />
        <p className="text-secondary font-body">{error}</p>
      </div>
    </div>
  );
}
