import { Icons } from '@/config/icons';
import { UserTopup } from '@/lib/types/user-topup.types';

interface StatsCardsProps {
  topups: UserTopup[];
}

export default function StatsCards({ topups }: StatsCardsProps) {
  const totalTopups = topups.length;
  const activeTopups = topups.filter((t) => t.isActive).length;
  const googlePayTopups = topups.filter((t) => t.paymentMethod === 'google').length;

  const stats = [
    {
      label: 'Total Topups',
      value: totalTopups,
      icon: Icons.zap,
      bgColor: 'bg-accent/20',
      iconColor: 'text-accent',
    },
    {
      label: 'Active',
      value: activeTopups,
      icon: Icons.check,
      bgColor: 'bg-secondary/20',
      iconColor: 'text-secondary',
    },
    {
      label: 'Google Pay',
      value: googlePayTopups,
      icon: Icons.subscriptionPlan,
      bgColor: 'bg-accent/20',
      iconColor: 'text-accent',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg border border-primary/10 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-secondary font-body">{stat.label}</p>
              <p className="text-3xl font-bold text-primary font-heading mt-1">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <stat.icon size={24} className={stat.iconColor} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
