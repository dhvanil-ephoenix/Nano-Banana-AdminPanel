'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useFeedbackAnalytics } from '@/lib/hooks/useFeedbackAnalytics';
import { Icons } from '@/config/icons';
import Link from 'next/link';

// Analytics components
import AnalyticsStatsCards from '@/components/feedback-system/analytics/AnalyticsStatsCards';
import ResponseTrendChart from '@/components/feedback-system/analytics/ResponseTrendChart';
import ResponseBreakdownChart from '@/components/feedback-system/analytics/ResponseBreakdownChart';
import RecentResponsesTable from '@/components/feedback-system/analytics/RecentResponsesTable';

export default function FeedbackAnalyticsPage() {
    const { data, recentResponses, userCache, groupCache, isLoading, error, refetch } = useFeedbackAnalytics();

    return (
        <AdminLayout>
            <div className="space-y-6">

                {/* Breadcrumbs */}
                <Breadcrumbs
                    items={[
                        { label: 'Feedback System', href: '/feedback-system' },
                        { label: 'Analytics' },
                    ]}
                />

                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary font-heading">
                            Feedback Analytics
                        </h1>
                        <p className="text-sm md:text-base text-secondary mt-2 font-body">
                            Track user responses and engagement across all feedback types
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={refetch}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Icons.refresh size={20} className={isLoading ? 'animate-spin' : ''} />
                            <span>Refresh</span>
                        </button>
                        <Link
                            href="/feedback-system/types"
                            className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
                        >
                            <Icons.folder size={20} />
                            <span>Types Library</span>
                        </Link>
                    </div>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="flex items-center gap-3 px-4 py-3 bg-secondary/10 border border-secondary/20 rounded-lg">
                        <Icons.alert size={18} className="text-secondary shrink-0" />
                        <p className="text-sm text-secondary font-body">{error}</p>
                        <button
                            onClick={refetch}
                            className="ml-auto text-xs font-semibold text-secondary hover:text-primary transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Stats Cards */}
                <AnalyticsStatsCards
                    totalResponses={data?.totalResponses ?? 0}
                    totalPositive={data?.totalPositive ?? 0}
                    totalNegative={data?.totalNegative ?? 0}
                    totalDismissed={data?.totalDismissed ?? 0}
                    conversionRate={data?.conversionRate ?? 0}
                />

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Trend Chart — takes 2/3 width */}
                    <div className="lg:col-span-2">
                        <ResponseTrendChart
                            dayWise={data?.dayWise ?? []}
                            monthWise={data?.monthWise ?? []}
                            yearWise={data?.yearWise ?? []}
                            isLoading={isLoading}
                        />
                    </div>

                    {/* Breakdown Chart — takes 1/3 width */}
                    <div className="lg:col-span-1">
                        <ResponseBreakdownChart
                            totalPositive={data?.totalPositive ?? 0}
                            totalNegative={data?.totalNegative ?? 0}
                            totalDismissed={data?.totalDismissed ?? 0}
                            isLoading={isLoading}
                        />
                    </div>
                </div>

                {/* Quick Insights */}
                {!isLoading && data && data.totalResponses > 0 && (
                    <div className="bg-white rounded-lg border border-primary/10 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                                <Icons.sparkles size={20} className="text-accent" />
                            </div>
                            <h2 className="text-xl font-bold text-primary font-heading">Quick Insights</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-background rounded-lg p-4 border border-primary/5">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-accent" />
                                    <p className="text-xs font-semibold text-secondary font-body uppercase tracking-wider">Conversion</p>
                                </div>
                                <p className="text-sm text-primary font-body">
                                    <span className="font-bold text-primary">{data.conversionRate}%</span> of users responded positively
                                    {data.conversionRate >= 50
                                        ? ' — great engagement!'
                                        : data.conversionRate >= 25
                                            ? ' — room for improvement.'
                                            : ' — consider reviewing your feedback flow.'}
                                </p>
                            </div>
                            <div className="bg-background rounded-lg p-4 border border-primary/5">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-secondary" />
                                    <p className="text-xs font-semibold text-secondary font-body uppercase tracking-wider">Dismissals</p>
                                </div>
                                <p className="text-sm text-primary font-body">
                                    <span className="font-bold text-primary">{data.totalDismissed}</span> users dismissed without responding
                                    {data.totalResponses > 0
                                        ? ` (${Math.round((data.totalDismissed / data.totalResponses) * 100)}% dismiss rate)`
                                        : ''}
                                </p>
                            </div>
                            <div className="bg-background rounded-lg p-4 border border-primary/5">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-primary/30" />
                                    <p className="text-xs font-semibold text-secondary font-body uppercase tracking-wider">Total</p>
                                </div>
                                <p className="text-sm text-primary font-body">
                                    <span className="font-bold text-primary">{data.totalResponses}</span> total responses collected across all feedback types
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Recent Responses Table */}
                <RecentResponsesTable
                    responses={recentResponses}
                    userCache={userCache}
                    groupCache={groupCache}
                    isLoading={isLoading}
                />

            </div>
        </AdminLayout>
    );
}
