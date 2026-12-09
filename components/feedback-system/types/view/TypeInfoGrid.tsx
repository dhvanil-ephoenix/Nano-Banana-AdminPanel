import { Icons } from '@/config/icons';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';
import { User } from '@/lib/types/user.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface TypeInfoGridProps {
    type: FeedbackType;
    creatorUser: User | null;
    updaterUser: User | null;
    formatTimestamp: (timestamp: any) => string;
}



export default function TypeInfoGrid({ type, creatorUser, updaterUser, formatTimestamp }: TypeInfoGridProps) {
    const basicCards = [
        {
            label: 'Type Name',
            value: type.name,
            icon: Icons.file,
            bgColor: 'bg-accent/10',
            iconColor: 'text-accent',
        },
        {
            label: 'System Key',
            value: type.key || 'N/A',
            icon: Icons.fileText,
            bgColor: 'bg-primary/5',
            iconColor: 'text-primary',
        },
        {
            label: 'Description',
            value: type.description || 'No description provided',
            icon: Icons.fileText,
            bgColor: 'bg-secondary/10',
            iconColor: 'text-secondary',
            fullWidth: true,
        },
    ];

    const triggerCards = [
        {
            label: 'Type ID',
            value: type.id,
            icon: Icons.fileText,
            bgColor: 'bg-accent/10',
            iconColor: 'text-accent',
        },

        {
            label: 'Frequency',
            value: type.trigger.frequency === 1 ? 'Every time' : `Every ${type.trigger.frequency} times`,
            icon: Icons.refresh,
            bgColor: 'bg-accent/10',
            iconColor: 'text-accent',
        },

        {
            label: 'Cooldown',
            value: type.trigger.cooldownHours === 0 ? 'No cooldown' : `${type.trigger.cooldownHours} hours`,
            icon: Icons.clock,
            bgColor: 'bg-accent/10',
            iconColor: 'text-accent',
        },
        {
            label: 'Max Show Count',
            value: type.trigger.maxShowCount === -1 ? 'Unlimited' : `${type.trigger.maxShowCount} times`,
            icon: Icons.info,
            bgColor: 'bg-secondary/10',
            iconColor: 'text-secondary',
        },
    ];

    const displayCards = [

        {
            label: 'Heatmap Level',
            value: type.display.userHeatmap || 'None',
            icon: Icons.trending,
            bgColor: 'bg-secondary/10',
            iconColor: 'text-secondary',
        },
        {
            label: 'Location Notes',
            value: type.appLocation.notes || 'No notes provided',
            icon: Icons.fileText,
            bgColor: 'bg-accent/10',
            iconColor: 'text-accent',
            fullWidth: true,
        },
    ];

    const renderGrid = (cards: any[]) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`bg-background rounded-lg p-4 border border-primary/10 ${card.fullWidth ? 'md:col-span-2 lg:col-span-3' : ''}`}
                >
                    <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 ${card.bgColor} rounded-lg flex items-center justify-center shrink-0`}>
                            <card.icon size={20} className={card.iconColor} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-secondary font-body mb-1">{card.label}</p>
                            <p className="text-base font-semibold text-primary font-body break-all capitalize">
                                {card.value}
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div className="space-y-10">
            {/* Basic Information Section */}
            <div>
                <h4 className="text-lg font-bold text-primary font-heading mb-6 flex items-center gap-2">
                    <Icons.file size={20} className="text-secondary" />
                    Basic Information
                </h4>
                {renderGrid(basicCards)}
            </div>

            {/* Trigger Rules Section */}
            <div>
                <h4 className="text-lg font-bold text-primary font-heading mb-6 flex items-center gap-2">
                    <Icons.zap size={20} className="text-secondary" />
                    Trigger Rules
                </h4>
                {renderGrid(triggerCards)}
            </div>

            {/* Display & Location Section */}
            <div>
                <h4 className="text-lg font-bold text-primary font-heading mb-6 flex items-center gap-2">
                    <Icons.globe size={20} className="text-accent" />
                    Display & Location
                </h4>
                {renderGrid(displayCards)}
            </div>

            {/* Audit Trail Section */}
            <div>
                <h4 className="text-lg font-bold text-primary font-heading mb-6 flex items-center gap-2">
                    <Icons.users size={20} className="text-secondary" />
                    Audit Trail
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Created By Card */}
                    <div className="bg-background rounded-lg p-4 border border-primary/10">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
                                {getImageUrl(creatorUser?.image) ? (
                                    <img
                                        src={getImageUrl(creatorUser?.image)}
                                        alt={creatorUser?.name || 'User'}
                                        className="w-10 h-10 rounded-lg object-cover"
                                    />
                                ) : null}
                                <div
                                    className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center"
                                    style={{ display: getImageUrl(creatorUser?.image) ? 'none' : 'flex' }}
                                >
                                    <Icons.users size={20} className="text-accent" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-secondary font-body mb-1">Created By</p>
                                <p className="text-base font-semibold text-primary font-body">
                                    {creatorUser?.name || 'System'}
                                </p>
                                {type.createdAt && (
                                    <p className="text-xs text-secondary font-body mt-1">
                                        {formatTimestamp(type.createdAt)}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Updated By Card */}
                    <div className="bg-background rounded-lg p-4 border border-primary/10">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
                                {getImageUrl(updaterUser?.image) ? (
                                    <img
                                        src={getImageUrl(updaterUser?.image)}
                                        alt={updaterUser?.name || 'User'}
                                        className="w-10 h-10 rounded-lg object-cover"
                                    />
                                ) : null}
                                <div
                                    className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center"
                                    style={{ display: getImageUrl(updaterUser?.image) ? 'none' : 'flex' }}
                                >
                                    <Icons.users size={20} className="text-secondary" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-secondary font-body mb-1">Updated By</p>
                                {type.updatedBy ? (
                                    <>
                                        <p className="text-base font-semibold text-primary font-body">
                                            {updaterUser?.name || 'Unknown'}
                                        </p>
                                        {type.updatedAt && (
                                            <p className="text-xs text-secondary font-body mt-1">
                                                {formatTimestamp(type.updatedAt)}
                                            </p>
                                        )}
                                    </>
                                ) : (
                                    <p className="text-base text-secondary font-body italic">
                                        Not updated yet
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
