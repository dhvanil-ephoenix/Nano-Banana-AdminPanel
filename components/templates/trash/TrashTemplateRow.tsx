import { Icons } from '@/config/icons';
import { NotificationTemplate } from '@/lib/types/notification.types';
import { User } from '@/lib/types/user.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface TrashTemplateRowProps {
  template: NotificationTemplate;
  index: number;
  userCache: Record<string, User>;
  formatTimestamp: (timestamp: any) => string | null;
  onView: (template: NotificationTemplate) => void;
  onRestore: (template: NotificationTemplate) => void;
  onPermanentDelete: (template: NotificationTemplate) => void;
}

export default function TrashTemplateRow({
  template,
  index,
  userCache,
  formatTimestamp,
  onView,
  onRestore,
  onPermanentDelete,
}: TrashTemplateRowProps) {
  const createdByUser = userCache[template.createdBy];
  const updatedByUser = template.updatedBy ? userCache[template.updatedBy] : null;
  const deletedByUser = template.deletedBy ? userCache[template.deletedBy] : null;

  return (
    <tr 
      className={`transition-colors ${
        index % 2 === 0
          ? 'bg-white hover:bg-background/50'
          : 'bg-background hover:bg-background-200'
      }`}
    >
      {/* Template Name */}
      <td className="px-6 py-4">
        <span className="text-sm font-semibold text-secondary">{template.name}</span>
      </td>

      {/* Type */}
      <td className="px-6 py-4">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary/20 text-secondary">
          {template.type}
        </span>
      </td>

      {/* Order */}
      <td className="px-6 py-4">
        <span className="text-sm text-secondary">{template.order}</span>
      </td>

      {/* Fields Count */}
      <td className="px-6 py-4 text-center">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-accent">
          {template.fields.length}
        </span>
      </td>

      {/* Created By */}
      <td className="px-6 py-4">
        {createdByUser ? (
          <div className="flex items-center gap-2">
            {getImageUrl(createdByUser.image) ? (
              <img
                src={getImageUrl(createdByUser.image)}
                alt={createdByUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-xs font-semibold">
                {createdByUser.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-primary truncate">{createdByUser.name}</p>
              <p className="text-xs text-secondary truncate">{formatTimestamp(template.createdAt)}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-secondary">Unknown</span>
        )}
      </td>

      {/* Updated By */}
      <td className="px-6 py-4">
        {updatedByUser && template.updatedAt ? (
          <div className="flex items-center gap-2">
            {getImageUrl(updatedByUser.image) ? (
              <img
                src={getImageUrl(updatedByUser.image)}
                alt={updatedByUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-xs font-semibold">
                {updatedByUser.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-primary truncate">{updatedByUser.name}</p>
              <p className="text-xs text-secondary truncate">{formatTimestamp(template.updatedAt)}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-secondary">Not updated</span>
        )}
      </td>

      {/* Deleted By */}
      <td className="px-6 py-4">
        {deletedByUser && template.deletedAt ? (
          <div className="flex items-center gap-2">
            {getImageUrl(deletedByUser.image) ? (
              <img
                src={getImageUrl(deletedByUser.image)}
                alt={deletedByUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-xs font-semibold">
                {deletedByUser.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-primary truncate">{deletedByUser.name}</p>
              <p className="text-xs text-secondary truncate">{formatTimestamp(template.deletedAt)}</p>
            </div>
          </div>
        ) : (
          <span className="text-sm text-secondary">Unknown</span>
        )}
      </td>

      {/* Actions */}
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onView(template)}
            className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
            title="View"
          >
            <Icons.eye size={18} />
          </button>
          <button
            onClick={() => onRestore(template)}
            className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
            title="Restore Template"
          >
            <Icons.rotateCcw size={18} />
          </button>
          <button
            onClick={() => onPermanentDelete(template)}
            className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
            title="Permanently Delete"
          >
            <Icons.trash size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}
