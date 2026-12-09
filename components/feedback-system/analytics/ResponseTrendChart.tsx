'use client';

import { useState } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { Icons } from '@/config/icons';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface DayWiseData {
    date: string;
    positive: number;
    negative: number;
    dismissed: number;
}

interface ResponseTrendChartProps {
    dayWise: { date: string; positive: number; negative: number; dismissed: number }[];
    monthWise: { month: string; positive: number; negative: number; dismissed: number }[];
    yearWise: { year: string; positive: number; negative: number; dismissed: number }[];
    isLoading: boolean;
}

type ViewType = 'day' | 'month' | 'year';

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border border-primary/10 rounded-lg p-3 shadow-lg">
                <p className="text-xs font-bold text-primary font-body mb-2">{label}</p>
                {payload.map((entry: any) => (
                    <div key={entry.dataKey} className="flex items-center gap-2 text-xs font-body">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-secondary capitalize">{entry.name}:</span>
                        <span className="font-semibold text-primary">{entry.value}</span>
                    </div>
                ))}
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

export default function ResponseTrendChart({ dayWise, monthWise, yearWise, isLoading }: ResponseTrendChartProps) {
    const [viewType, setViewType] = useState<ViewType>('day');

    const totalInPeriod = dayWise.reduce(
        (acc, d) => acc + d.positive + d.negative + d.dismissed,
        0
    );

    const currentData =
        viewType === 'day' ? dayWise :
            viewType === 'month' ? monthWise :
                yearWise;

    const dataKey =
        viewType === 'day' ? 'date' :
            viewType === 'month' ? 'month' :
                'year';

    const getTitle = () => {
        if (viewType === 'day') return 'Daily Response Trends (Last 30 Days)';
        if (viewType === 'month') return 'Monthly Response Trends (Last 12 Months)';
        return 'Yearly Response Trends (Last 5 Years)';
    };

    return (
        <div className="bg-white rounded-lg border border-primary/10 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                        <Icons.chart size={20} className="text-accent" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-primary font-heading">
                            {getTitle()}
                        </h2>
                        <p className="text-xs text-secondary font-body">
                            {totalInPeriod} total responses
                        </p>
                    </div>
                </div>

                {/* Day / Monthly / Yearly filter buttons */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setViewType('day')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${viewType === 'day'
                            ? 'bg-accent text-white'
                            : 'bg-background text-primary hover:bg-accent/10'
                            }`}
                    >
                        Daily
                    </button>
                    <button
                        onClick={() => setViewType('month')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${viewType === 'month'
                            ? 'bg-accent text-white'
                            : 'bg-background text-primary hover:bg-accent/10'
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setViewType('year')}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${viewType === 'year'
                            ? 'bg-accent text-white'
                            : 'bg-background text-primary hover:bg-accent/10'
                            }`}
                    >
                        Yearly
                    </button>
                </div>
            </div>

            {/* Chart */}
            {isLoading ? (
                <div className="h-[300px]">
                    <Skeleton height={260} />
                    <div className="mt-4 flex justify-center gap-6">
                        <Skeleton width={80} height={12} />
                        <Skeleton width={80} height={12} />
                        <Skeleton width={80} height={12} />
                    </div>
                </div>
            ) : dayWise.length === 0 ? (
                <div className="h-[300px] flex flex-col items-center justify-center bg-background/30 rounded-lg border-2 border-dashed
  border-primary/10">
                    <Icons.chart size={40} className="text-secondary/30 mb-3" />
                    <p className="text-sm font-semibold text-primary font-body">No response data yet</p>
                    <p className="text-xs text-secondary font-body mt-1">Responses will appear here once users interact with feedback</p>
                </div>
            ) : (
                <>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={currentData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                            <defs>
                                <linearGradient id="gradPositive" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06A77D" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#06A77D" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="gradNegative" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="gradDismissed" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6b7280" stopOpacity={0.12} />
                                    <stop offset="95%" stopColor="#6b7280" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis
                                dataKey={dataKey}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 11, fill: '#6B7280', fontFamily: 'Inter' }}
                                dy={8}
                                interval={viewType === 'day' ? 4 : 0}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 11, fill: '#6B7280', fontFamily: 'Inter' }}
                                allowDecimals={false}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="positive"
                                name="Positive"
                                stroke="#06A77D"
                                strokeWidth={2.5}
                                fill="url(#gradPositive)"
                                dot={false}
                                activeDot={{ r: 5, fill: '#06A77D', strokeWidth: 0 }}
                            />
                            <Area
                                type="monotone"
                                dataKey="negative"
                                name="Negative"
                                stroke="#ef4444"
                                strokeWidth={2.5}
                                fill="url(#gradNegative)"
                                dot={false}
                                activeDot={{ r: 5, fill: '#ef4444', strokeWidth: 0 }}
                            />
                            <Area
                                type="monotone"
                                dataKey="dismissed"
                                name="Dismissed"
                                stroke="#6b7280"
                                strokeWidth={2}
                                fill="url(#gradDismissed)"
                                dot={false}
                                activeDot={{ r: 5, fill: '#6b7280', strokeWidth: 0 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                    <CustomLegend />
                </>
            )}
        </div>
    );
}
