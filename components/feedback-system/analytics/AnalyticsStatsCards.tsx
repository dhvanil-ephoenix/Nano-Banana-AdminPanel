'use client';

import { Icons } from '@/config/icons';

interface AnalyticsStatsCardsProps {
    totalResponses: number;
    totalPositive: number;
    totalNegative: number;
    totalDismissed: number;
    conversionRate: number;
}

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle: string;
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    badge?: { label: string; color: string };
}

function StatCard({ title, value, subtitle, icon: Icon, iconBg, iconColor, badge }: StatCardProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 p-6">
            <div className="flex items-start justify-between mb-4">
                <div className={`w-11 h-11 ${iconBg} rounded-lg flex items-center justify-center shrink-0`}>
                    <Icon size={22} className={iconColor} />
                </div>
                {badge && (
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${badge.color}`}>
                        {badge.label}
                    </span>
                )}
            </div>
            <p className="text-3xl font-bold text-primary font-heading">{value}</p>
            <p className="text-sm font-semibold text-primary font-body mt-1">{title}</p>
            <p className="text-xs text-secondary font-body mt-0.5">{subtitle}</p>
        </div>
    );
}

export default function AnalyticsStatsCards({
    totalResponses,
    totalPositive,
    totalNegative,
    totalDismissed,
    conversionRate,
}: AnalyticsStatsCardsProps) {
    const positiveRate = totalResponses > 0
        ? Math.round((totalPositive / totalResponses) * 100)
        : 0;
    const negativeRate = totalResponses > 0
        ? Math.round((totalNegative / totalResponses) * 100)
        : 0;
    const dismissedRate = totalResponses > 0
        ? Math.round((totalDismissed / totalResponses) * 100)
        : 0;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
            {/* Total Responses */}
            <StatCard
                title="Total Responses"
                value={totalResponses}
                subtitle="All user feedback collected"
                icon={Icons.feedback}
                iconBg="bg-accent/20"
                iconColor="text-accent"
            />

            {/* Positive */}
            <StatCard
                title="Positive"
                value={totalPositive}
                subtitle="User said Yes / Liked it"
                icon={Icons.check}
                iconBg="bg-accent/20"
                iconColor="text-accent"
                badge={{ label: `${positiveRate}%`, color: 'bg-accent/20 text-primary' }}
            />

            {/* Negative */}
            <StatCard
                title="Negative"
                value={totalNegative}
                subtitle="User said No / Disliked"
                icon={Icons.x}
                iconBg="bg-secondary/10"
                iconColor="text-secondary"
                badge={{ label: `${negativeRate}%`, color: 'bg-secondary/10 text-secondary' }}
            />

            {/* Dismissed */}
            <StatCard
                title="Dismissed"
                value={totalDismissed}
                subtitle="Closed without responding"
                icon={Icons.bellOff}
                iconBg="bg-primary/5"
                iconColor="text-primary"
                badge={{ label: `${dismissedRate}%`, color: 'bg-primary/5 text-primary' }}
            />

            {/* Conversion Rate */}
            <StatCard
                title="Conversion Rate"
                value={`${conversionRate}%`}
                subtitle="Positive vs Total Responses"
                icon={Icons.trending}
                iconBg="bg-accent/20"
                iconColor="text-accent"
                badge={{
                    label: conversionRate >= 50 ? 'Good' : conversionRate >= 25 ? 'Fair' : 'Low',
                    color: conversionRate >= 50
                        ? 'bg-accent/20 text-primary'
                        : conversionRate >= 25
                            ? 'bg-secondary/10 text-secondary'
                            : 'bg-primary/5 text-primary',
                }}
            />
        </div>
    );
}
