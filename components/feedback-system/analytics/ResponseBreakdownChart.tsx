
'use client';

import { useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from 'recharts';
import { Icons } from '@/config/icons';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface ResponseBreakdownChartProps {
    totalPositive: number;
    totalNegative: number;
    totalDismissed: number;
    isLoading: boolean;
}

type ViewType = 'pie' | 'bar';

const RESPONSE_COLORS = {
    positive: '#06A77D',
    negative: '#ef4444',
    dismissed: '#6b7280',
};

const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    if (percent < 0.05) return null;
    return (
        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700} fontFamily="Inter">
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border border-primary/10 rounded-lg p-3 shadow-lg">
                <p className="text-xs font-bold text-primary font-body capitalize mb-1">{payload[0].name}</p>
                <p className="text-sm font-bold text-primary font-body">{payload[0].value} responses</p>
            </div>
        );
    }
    return null;
};

const CustomLegend = () => (
    <div className="flex items-center justify-center gap-6 mt-3 text-xs font-body">
        <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#06A77D' }} />
            <span className="text-primary font-medium">Positive</span>
        </div>
        <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ef4444' }} />
            <span className="text-primary font-medium">Negative</span>
        </div>
        <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#6b7280' }} />
            <span className="text-primary font-medium">Dismissed</span>
        </div>
    </div>
);

export default function ResponseBreakdownChart({
    totalPositive,
    totalNegative,
    totalDismissed,
    isLoading,
}: ResponseBreakdownChartProps) {
    const [viewType, setViewType] = useState<ViewType>('pie');

    const total = totalPositive + totalNegative + totalDismissed;

    const pieData = [
        { name: 'Positive', value: totalPositive, color: RESPONSE_COLORS.positive },
        { name: 'Negative', value: totalNegative, color: RESPONSE_COLORS.negative },
        { name: 'Dismissed', value: totalDismissed, color: RESPONSE_COLORS.dismissed },
    ].filter((d) => d.value > 0);

    const barData = [
        { name: 'Positive', count: totalPositive, fill: RESPONSE_COLORS.positive },
        { name: 'Negative', count: totalNegative, fill: RESPONSE_COLORS.negative },
        { name: 'Dismissed', count: totalDismissed, fill: RESPONSE_COLORS.dismissed },
    ];

    return (
        <div className="bg-white rounded-lg border border-primary/10 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                        <Icons.layers size={20} className="text-secondary" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-primary font-heading">Response Breakdown</h2>
                        <p className="text-xs text-secondary font-body">
                            Distribution of {total} total responses
                        </p>
                    </div>
                </div>

                {/* View Toggle */}
                <div className="flex items-center gap-1 bg-background rounded-lg p-1">
                    <button
                        onClick={() => setViewType('pie')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${viewType === 'pie'
                            ? 'bg-white text-primary shadow-sm'
                            : 'text-secondary hover:text-primary'
                            }`}
                    >
                        Pie
                    </button>
                    <button
                        onClick={() => setViewType('bar')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${viewType === 'bar'
                            ? 'bg-white text-primary shadow-sm'
                            : 'text-secondary hover:text-primary'
                            }`}
                    >
                        Bar
                    </button>
                </div>
            </div>

            {/* Chart */}
            {isLoading ? (
                <div className="h-[300px]">
                    <Skeleton height={280} />
                </div>
            ) : total === 0 ? (
                <div className="h-[300px] flex flex-col items-center justify-center bg-background/30 rounded-lg border-2 border-dashed
  border-primary/10">
                    <Icons.layers size={36} className="text-secondary/30 mb-3" />
                    <p className="text-sm font-semibold text-primary font-body">No responses yet</p>
                    <p className="text-xs text-secondary font-body mt-1">Breakdown will appear once users respond</p>
                </div>
            ) : viewType === 'pie' ? (
                <>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                outerRadius={110}
                                dataKey="value"
                                labelLine={false}
                                label={<CustomPieLabel />}
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                    <CustomLegend />
                </>
            ) : (
                <>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: '#6B7280', fontFamily: 'Inter' }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 11, fill: '#6B7280', fontFamily: 'Inter' }}
                                allowDecimals={false}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Responses">
                                {barData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <CustomLegend />
                </>
            )}
        </div>
    );
}