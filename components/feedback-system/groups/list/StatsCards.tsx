import { Icons } from '@/config/icons';
import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';

interface StatsCardsProps {
    groups: FeedbackGroup[];
}

export default function StatsCards({ groups }: StatsCardsProps) {
    const total = groups.length;
    const active = groups.filter((g) => g.isActive).length;
    const inactive = total - active;

    const stats = [
        { label: 'Total Groups', value: total, icon: Icons.layers, bgColor: 'bg-accent/20', iconColor: 'text-accent' },
        { label: 'Active', value: active, icon: Icons.zap, bgColor: 'bg-accent/20', iconColor: 'text-accent' },
        { label: 'Inactive', value: inactive, icon: Icons.bellOff, bgColor: 'bg-secondary/20', iconColor: 'text-secondary' },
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
