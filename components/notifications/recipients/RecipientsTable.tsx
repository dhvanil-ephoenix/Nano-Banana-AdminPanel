import { Icons } from '@/config/icons';
import { NotificationRecipient } from '@/lib/types/notification-history.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface RecipientsTableProps {
  recipients: NotificationRecipient[];
}

export default function RecipientsTable({ recipients }: RecipientsTableProps) {
  if (recipients.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
        <Icons.users size={48} className="text-secondary mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-primary mb-2">No Recipients</h3>
        <p className="text-secondary">
          No recipient information available for this notification.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                User
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Device
              </th>
              <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                Total Accounts
              </th>
            </tr>
          </thead>
          <tbody>
            {recipients.map((recipient, index) => {
              return (
                <tr 
                  key={recipient.deviceId} 
                  className={`transition-colors ${
                    index % 2 === 0
                      ? 'bg-white hover:bg-background/50'
                      : 'bg-background hover:bg-background-200'
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-accent/20">
                        {getImageUrl(recipient.image) ? (
                          <img 
                            src={getImageUrl(recipient.image)} 
                            alt={recipient.name}
                            className="w-10 h-10 object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                              if (placeholder) placeholder.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div 
                          className="w-10 h-10 flex items-center justify-center"
                          style={{ display: getImageUrl(recipient.image) ? 'none' : 'flex' }}
                        >
                          <Icons.user size={20} className="text-accent" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary">{recipient.name}</p>
                        <p className="text-xs text-secondary">{recipient.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icons.smartphone size={16} className="text-secondary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-primary">{recipient.deviceInfo?.model || 'Unknown'}</p>
                        <p className="text-xs text-secondary">{recipient.deviceInfo?.os || 'Unknown OS'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                      {recipient.accountCount || 0}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
