import { Icons } from '@/config/icons';
import { NotificationHistory } from '@/lib/types/notification-history.types';
import { User } from '@/lib/types/user.types';
import { formatTimestamp } from '@/lib/utils/format.utils';
import { getImageUrl } from '@/lib/utils/image.utils';

interface NotificationInfoGridProps {
  notification: NotificationHistory;
  sentByUser: User | null;
  recipientsCount: number;
}

export default function NotificationInfoGrid({
  notification,
  sentByUser,
  recipientsCount,
}: NotificationInfoGridProps) {
  const successRate = notification.targetCount > 0 
    ? Math.round((notification.successCount / notification.targetCount) * 100) 
    : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Title */}
      <div className="bg-background rounded-lg p-4 border border-primary/10 md:col-span-2">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.bell size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Notification Title</p>
            <p className="text-lg font-bold text-primary font-body">
              {notification.title}
            </p>
          </div>
        </div>
      </div>

      {/* Notification ID */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.file size={20} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Notification ID</p>
            <p className="text-base font-semibold text-primary font-body break-all">
              {notification.id}
            </p>
          </div>
        </div>
      </div>

      {/* Template */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.file size={20} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-1">Template</p>
            <p className="text-base font-semibold text-primary font-body">
              {notification.templateName}
            </p>
            <p className="text-xs text-secondary mt-1">
              Type: {notification.templateType}
            </p>
          </div>
        </div>
      </div>

      {/* Total Recipients */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.users size={20} className="text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Total Recipients</p>
            <p className="text-base font-semibold text-primary font-body">
              {recipientsCount} devices
            </p>
          </div>
        </div>
      </div>

      {/* Success Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.check size={20} className="text-green-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Successful</p>
            <p className="text-base font-semibold text-primary font-body">
              {notification.successCount}
            </p>
          </div>
        </div>
      </div>

      {/* Failed Count */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.alert size={20} className="text-red-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Failed</p>
            <p className="text-base font-semibold text-primary font-body">
              {notification.failureCount}
            </p>
          </div>
        </div>
      </div>

      {/* Success Rate */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.trending size={20} className="text-accent" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Success Rate</p>
            <p className="text-base font-semibold text-primary font-body">
              {successRate}%
            </p>
          </div>
        </div>
      </div>

      {/* Sent By */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            {getImageUrl(sentByUser?.image) ? (
              <img
                src={getImageUrl(sentByUser?.image)}
                alt={sentByUser?.name || 'User'}
                className="w-10 h-10 rounded-lg object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = 'flex';
                }}
              />
            ) : null}
            <div 
              className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center"
              style={{ display: getImageUrl(sentByUser?.image) ? 'none' : 'flex' }}
            >
              <Icons.user size={20} className="text-accent" />
            </div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Sent By</p>
            <p className="text-base font-semibold text-primary font-body">
              {sentByUser?.name || 'Unknown'}
            </p>
            {sentByUser?.email && (
              <p className="text-xs text-secondary font-body mt-1">
                {sentByUser.email}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Sent At */}
      <div className="bg-background rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.calendar size={20} className="text-secondary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-secondary font-body mb-1">Sent At</p>
            <p className="text-base font-semibold text-primary font-body">
              {formatTimestamp(notification.sentAt)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
