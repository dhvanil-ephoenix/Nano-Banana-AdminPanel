import { Icons } from '@/config/icons';
import { FeedbackGroup } from '@/lib/types/feedback-dynamic.types';

interface TrashStatsCardsProps {
    groups: FeedbackGroup[];
}

export default function TrashStatsCards({ groups }: TrashStatsCardsProps) {
    const totalDeleted = groups.length;
    const highPriority = groups.filter(g => g.priority <= 10).length;

    const stats = [
        {
            label: 'Total Deleted',
            value: totalDeleted,
            icon: Icons.trash,
            color: 'text-secondary',
            bgColor: 'bg-secondary/10',
        },
        {
            label: 'High Priority',
            value: highPriority,
            icon: Icons.zap,
            color: 'text-accent',
            bgColor: 'bg-accent/10',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-body">
            {stats.map((stat, index) => (
                <div key={index} className="bg-white p-6 rounded-lg border border-primary/10 flex items-center justify-between">
                    <div>
                        <p className="text-sm text-secondary font-medium">{stat.label}</p>
                        <p className="text-2xl font-bold text-primary mt-1">{stat.value}</p>
                    </div>
                    <div className={`${stat.bgColor} p-3 rounded-lg`}>
                        <stat.icon className={`${stat.color}`} size={24} />
                    </div>
                </div>
            ))}
        </div>
    );
}
