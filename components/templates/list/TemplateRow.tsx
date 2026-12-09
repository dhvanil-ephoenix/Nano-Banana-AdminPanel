import { Icons } from '@/config/icons';
import { NotificationTemplate } from '@/lib/types/notification.types';
import { User } from '@/lib/types/user.types';
import UserCell from './UserCell';

interface TemplateRowProps {
  template: NotificationTemplate;
  index: number;
  userCache: Record<string, User>;
  formatTimestamp: (timestamp: any) => string | null;
  onView: (templateId: string) => void;
  onEdit: (templateId: string) => void;
  onDelete: (template: NotificationTemplate) => void;
}

export default function TemplateRow({
  template,
  index,
  userCache,
  formatTimestamp,
  onView,
  onEdit,
  onDelete,
}: TemplateRowProps) {
  const createdByUser = userCache[template.createdBy];
  const updatedByUser = template.updatedBy ? userCache[template.updatedBy] : null;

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
        <span className="text-sm font-semibold text-primary">{template.name}</span>
      </td>

      {/* Type */}
      <td className="px-6 py-4">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-accent">
          {template.type}
        </span>
      </td>

      {/* Order */}
      <td className="px-6 py-4">
        <span className="text-sm text-primary">{template.order}</span>
      </td>

      {/* Fields Count */}
      <td className="px-6 py-4 text-center">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary/20 text-primary">
          {template.fields.length}
        </span>
      </td>

      {/* Created By */}
      <td className="px-6 py-4">
        <UserCell
          user={createdByUser || null}
          timestamp={template.createdAt}
          formatTimestamp={formatTimestamp}
        />
      </td>

      {/* Updated By */}
      <td className="px-6 py-4">
        {updatedByUser && template.updatedAt ? (
          <UserCell
            user={updatedByUser}
            timestamp={template.updatedAt}
            formatTimestamp={formatTimestamp}
          />
        ) : (
          <span className="text-secondary text-xs">Not updated</span>
        )}
      </td>

      {/* Actions */}
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => onView(template.id)}
            className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
            title="View"
          >
            <Icons.eye size={18} />
          </button>
          <button
            onClick={() => onEdit(template.id)}
            className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
            title="Edit"
          >
            <Icons.edit size={18} />
          </button>
          <button
            onClick={() => onDelete(template)}
            className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
            title="Delete"
          >
            <Icons.trash size={18} />
          </button>
        </div>
      </td>
    </tr>
  );
}
