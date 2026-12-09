'use client';

import { Icons } from '@/config/icons';
import { FeedbackResponseRecord, FeedbackGroup } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { getImageUrl } from '@/lib/utils/image.utils';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface RecentResponsesTableProps {
    responses: FeedbackResponseRecord[];
    userCache: Record<string, User>;
    groupCache: Record<string, FeedbackGroup>;
    isLoading: boolean;
}

const RESPONSE_BADGE: Record<string, { label: string; className: string; icon: React.ElementType }> = {
    positive: {
        label: 'Positive',
        className: 'bg-[#06A77D]/10 text-[#06A77D]',
        icon: Icons.check,
    },
    negative: {
        label: 'Negative',
        className: 'bg-red-50 text-red-500',
        icon: Icons.x,
    },
    dismissed: {
        label: 'Dismissed',
        className: 'bg-primary/5 text-secondary',
        icon: Icons.bellOff,
    },
};

function formatTimestamp(timestamp: any): string {
    if (!timestamp) return '-';
    try {
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    } catch {
        return '-';
    }
}

export default function RecentResponsesTable({ responses, userCache, groupCache, isLoading }: RecentResponsesTableProps) {
    return (
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden font-body">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-primary/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                        <Icons.feedback size={20} className="text-accent" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-primary font-heading">Recent Responses</h2>
                        <p className="text-xs text-secondary font-body">
                            Latest {responses.length} user feedback responses
                        </p>
                    </div>
                </div>
            </div>

            {/* Table */}
            {isLoading ? (
                <div className="divide-y divide-primary/5">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className={`flex items-center gap-4 px-6 py-4 ${
                                i % 2 === 0 ? 'bg-white' : 'bg-background/30'
                            }`}
                        >
                            <Skeleton circle width={36} height={36} />
                            <div className="flex-1">
                                <Skeleton width="35%" height={14} />
                                <Skeleton width="55%" height={11} style={{ marginTop: 4 }} />
                            </div>
                            <Skeleton width={110} height={26} borderRadius={6} />
                            <Skeleton width={90} height={26} borderRadius={20} />
                            <Skeleton width={60} height={14} />
                            <Skeleton width={90} height={14} />
                        </div>
                    ))}
                </div>
            ) : responses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16">
                    <div className="w-14 h-14 bg-background rounded-full flex items-center justify-center mb-4">
                        <Icons.feedback size={28} className="text-secondary/30" />
                    </div>
                    <p className="text-sm font-semibold text-primary font-body">No responses yet</p>
                    <p className="text-xs text-secondary font-body mt-1">
                        Responses will appear here once users interact with feedback prompts
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed">
                        <thead className="bg-background border-b border-primary/10">
                            <tr>
                                <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">User</th>
                                <th className="w-44 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Group</th>
                                <th className="w-32 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Response</th>
                                <th className="w-24 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Step</th>
                                <th className="w-40 px-6 py-4 text-left text-sm font-semibold text-primary font-body">Responded At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {responses.map((record, index) => {
                                const badge = RESPONSE_BADGE[record.response] ?? RESPONSE_BADGE.dismissed;
                                const BadgeIcon = badge.icon;
                                return (
                                    <tr
                                        key={record.id}
                                        className={`transition-colors border-b border-primary/5 ${
                                            index % 2 === 0
                                                ? 'bg-white hover:bg-background/50'
                                                : 'bg-background/30 hover:bg-background-200'
                                        }`}
                                    >
                                        {/* User */}
                                        <td className="px-6 py-4 text-sm text-primary font-body">
                                            <div className="flex items-center gap-2">
                                                {(() => {
                                                    const user = userCache[record.userId];
                                                    const name = user?.name || record.userId;
                                                    const email = user?.email || '';
                                                    const photo = getImageUrl(user?.image) || '';
                                                    return (
                                                        <>
                                                            {photo ? (
                                                                <img
                                                                    src={photo}
                                                                    alt={name}
                                                                    className="w-8 h-8 rounded-full object-cover border border-accent/20 shrink-0"
                                                                />
                                                            ) : (
                                                                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                                                                    <span className="text-sm font-bold text-accent">
                                                                        {name.charAt(0).toUpperCase()}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-semibold text-primary font-body truncate">{name}</p>
                                                                {email && (
                                                                    <p className="text-xs text-secondary font-body truncate">{email}</p>
                                                                )}
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </td>

                                        {/* Group */}
                                        <td className="px-6 py-4 text-sm text-primary font-body">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-secondary/10 text-secondary font-body w-fit">
                                                    <Icons.layers size={12} className="text-secondary" />
                                                    {groupCache[record.groupId]?.name ?? 'Unknown Group'}
                                                </span>
                                            </div>
                                        </td>



                                        {/* Response */}
                                        <td className="px-6 py-4 text-sm text-primary font-body">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${badge.className}`}>
                                                <BadgeIcon size={12} />
                                                {badge.label}
                                            </span>
                                        </td>

                                        {/* Step */}
                                        <td className="px-6 py-4 text-sm text-primary font-body">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-secondary/10 text-secondary">
                                                Step {record.stepReachedAt}
                                            </span>
                                        </td>

                                        {/* Responded At */}
                                        <td className="px-6 py-4 text-sm text-secondary font-body">
                                            {formatTimestamp(record.respondedAt)}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
