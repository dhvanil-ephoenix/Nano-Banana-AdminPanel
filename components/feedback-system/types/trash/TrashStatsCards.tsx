import { Icons } from '@/config/icons';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';

interface TrashStatsCardsProps {
    types: FeedbackType[];
}

export default function TrashStatsCards({ types }: TrashStatsCardsProps) {
    const totalCount = types.length;
    const activeWhenDeleted = types.filter((t) => t.isActive).length;
    const totalFlowSteps = types.reduce((sum, t) => sum + (t.flow?.length || 0), 0);

    const recentlyDeleted = types.filter(t => {
        const deletedAt = t.deletedAt?.toDate?.() || new Date(t.deletedAt as any);
        return (Date.now() - deletedAt.getTime()) < 24 * 60 * 60 * 1000;
    }).length;

    const stats = [
        {
            label: 'Deleted Types',
            value: totalCount,
            icon: Icons.trash,
            bgColor: 'bg-secondary/20',
            iconColor: 'text-secondary',
        },
        {
            label: 'Were Active',
            value: activeWhenDeleted,
            icon: Icons.zap,
            bgColor: 'bg-accent/20',
            iconColor: 'text-accent',
        },
        {
            label: 'Total Steps',
            value: totalFlowSteps,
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
