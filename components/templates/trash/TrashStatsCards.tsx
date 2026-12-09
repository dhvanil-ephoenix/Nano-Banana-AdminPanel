import { Icons } from '@/config/icons';
import { NotificationTemplate } from '@/lib/types/notification.types';

interface TrashStatsCardsProps {
  templates: NotificationTemplate[];
}

export default function TrashStatsCards({ templates }: TrashStatsCardsProps) {
  const totalTemplates = templates.length;
  const totalFields = templates.reduce(
    (sum, t) => sum + (t.fields?.length || 0),
    0
  );
  const avgFields = totalTemplates > 0 
    ? (totalFields / totalTemplates).toFixed(1) 
    : '0';
  
  const typeCount = templates.reduce((acc, t) => {
    acc[t.type] = (acc[t.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stats = [
    {
      label: 'Deleted Templates',
      value: totalTemplates,
      icon: Icons.trash,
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
    {
      label: 'Avg Fields',
      value: avgFields,
      icon: Icons.chart,
      bgColor: 'bg-secondary/20',
      iconColor: 'text-secondary',
    },
    {
      label: 'Template Types',
      value: Object.keys(typeCount).length,
      icon: Icons.layers,
      bgColor: 'bg-accent/20',
      iconColor: 'text-accent',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
