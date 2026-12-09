import { Icons } from '@/config/icons';
import { NotificationTemplate } from '@/lib/types/notification.types';

interface StatsCardsProps {
  templates: NotificationTemplate[];
}

export default function StatsCards({ templates }: StatsCardsProps) {
  const totalTemplates = templates.length;
  const totalFields = templates.reduce(
    (sum, t) => sum + (t.fields?.length || 0),
    0
  );
  const activeTemplates = templates.filter(t => t.isActive).length;

  const stats = [
    {
      label: 'Total Templates',
      value: totalTemplates,
      icon: Icons.bell,
      bgColor: 'bg-accent/20',
      iconColor: 'text-accent',
    },
    {
      label: 'Active Templates',
      value: activeTemplates,
      icon: Icons.check,
      bgColor: 'bg-secondary/20',
      iconColor: 'text-secondary',
    },
    {
      label: 'Total Fields',
      value: totalFields,
      icon: Icons.file,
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
              <p className="text-sm text-secondary font-body">
                {stat.label}
              </p>
              <p className="text-3xl font-bold text-primary font-heading mt-1">
                {stat.value}
              </p>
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
