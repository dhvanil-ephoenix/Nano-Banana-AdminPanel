import { Icons } from '@/config/icons';
import { NotificationHistory } from '@/lib/types/notification-history.types';

interface NotificationHeaderProps {
  notification: NotificationHistory;
}

export default function NotificationHeader({ notification }: NotificationHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
      <div className="flex items-start gap-6">
        {/* Notification Image */}
        <div className="relative flex-shrink-0">
          {notification.imageUrl ? (
            <div className="relative group">
              <img
                src={notification.imageUrl}
                alt="Notification preview"
                className="w-64 h-64 rounded-lg object-cover border-4 border-white shadow-lg"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                  if (placeholder) placeholder.style.display = 'flex';
                }}
              />
              <div 
                className="w-64 h-64 rounded-lg bg-accent/20 border-4 border-white shadow-lg flex items-center justify-center"
                style={{ display: 'none' }}
              >
                <Icons.bell size={64} className="text-accent" />
              </div>
            </div>
          ) : (
            <div className="w-64 h-64 rounded-lg bg-accent/20 border-4 border-white shadow-lg flex items-center justify-center">
              <Icons.bell size={64} className="text-accent" />
            </div>
          )}
        </div>

        {/* Notification Basic Info */}
        <div className="flex-1 min-w-0">
          <h2 className="text-3xl font-bold text-primary font-heading mb-2">
            {notification.title}
          </h2>
          <p className="text-base text-primary font-body mb-6 leading-relaxed">
            {notification.body}
          </p>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-accent/20 text-primary">
              <Icons.send size={16} className="mr-2" />
              {notification.templateName}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
              <Icons.users size={16} className="mr-2" />
              {notification.targetCount} devices
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
              <Icons.check size={16} className="mr-2" />
              {notification.successCount} success
            </span>
            {notification.failureCount > 0 && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                <Icons.alert size={16} className="mr-2" />
                {notification.failureCount} failed
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
