import { NotificationTemplate } from '@/lib/types/notification.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useTemplatesTrash';
import SortableHeader from './SortableHeader';
import TrashTemplateRow from './TrashTemplateRow';

interface TrashTableProps {
  templates: NotificationTemplate[];
  userCache: Record<string, User>;
  sortField: SortField;
  sortOrder: SortOrder;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: SortField) => void;
  onView: (template: NotificationTemplate) => void;
  onRestore: (template: NotificationTemplate) => void;
  onPermanentDelete: (template: NotificationTemplate) => void;
}

export default function TrashTable({
  templates,
  userCache,
  sortField,
  sortOrder,
  formatTimestamp,
  onSort,
  onView,
  onRestore,
  onPermanentDelete,
}: TrashTableProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              {/* Template Name */}
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="name"
                  label="Template"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              {/* Type */}
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="type"
                  label="Type"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              {/* Order */}
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="order"
                  label="Order"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              {/* Fields */}
              <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                Fields
              </th>
              {/* Created By */}
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Created By
              </th>
              {/* Updated By */}
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Updated By
              </th>
              {/* Deleted By */}
              <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="deletedAt"
                  label="Deleted By"
                  currentSortField={sortField}
                  currentSortOrder={sortOrder}
                  onSort={onSort}
                />
              </th>
              {/* Actions */}
              <th className="px-6 py-4 text-right text-sm font-semibold text-primary font-body">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {templates.map((template, index) => (
              <TrashTemplateRow
                key={template.id}
                template={template}
                index={index}
                userCache={userCache}
                formatTimestamp={formatTimestamp}
                onView={onView}
                onRestore={onRestore}
                onPermanentDelete={onPermanentDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
