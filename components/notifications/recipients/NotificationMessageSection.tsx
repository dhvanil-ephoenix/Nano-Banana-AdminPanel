import { Icons } from '@/config/icons';
import { NotificationHistory } from '@/lib/types/notification-history.types';

interface NotificationMessageSectionProps {
  notification: NotificationHistory;
}

export default function NotificationMessageSection({ notification }: NotificationMessageSectionProps) {
  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icons.file size={20} className="text-accent" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-primary font-heading mb-1">
            Notification Message
          </h3>
          <p className="text-sm text-secondary">
            The complete message sent to users
          </p>
        </div>
      </div>
      <div className="bg-white rounded-lg p-4 border border-primary/10">
        <p className="text-base text-primary font-body leading-relaxed whitespace-pre-wrap">
          {notification.body}
        </p>
      </div>
    </div>
  );
}
