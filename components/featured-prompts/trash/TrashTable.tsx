import { Icons } from '@/config/icons';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useFeaturedPromptsTrash';
import SortableHeader from '../list/SortableHeader';
import UserCell from '@/components/prompts/list/UserCell';
import { getImageUrl } from '@/lib/utils/image.utils';

interface TrashTableProps {
  prompts: FeaturedPrompt[];
  userCache: Record<string, User>;
  sortField: SortField;
  sortOrder: SortOrder;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: SortField) => void;
  onView: (prompt: FeaturedPrompt) => void;
  onRestore: (prompt: FeaturedPrompt) => void;
  onPermanentDelete: (prompt: FeaturedPrompt) => void;
}

export default function TrashTable({
  prompts,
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
        <table className="w-full table-fixed">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              {/* Image - Fixed width */}
              <th className="w-24 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Image
              </th>
              {/* Title - Flexible */}
              <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field="title"
                  label="Title"
                  currentSortField={sortField as any}
                  currentSortOrder={sortOrder}
                  onSort={onSort as any}
                />
              </th>
              {/* Deleted At - Fixed width */}
              <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                <SortableHeader
                  field={"deletedAt" as any}
                  label="Deleted At"
                  currentSortField={sortField as any}
                  currentSortOrder={sortOrder}
                  onSort={onSort as any}
                />
              </th>
              {/* Deleted By - Fixed width */}
              <th className="w-48 px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                Deleted By
              </th>
              {/* Actions - Fixed width */}
              <th className="w-40 px-6 py-4 text-right text-sm font-semibold text-primary font-body">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {prompts.map((prompt, index) => (
              <tr
                key={prompt.id}
                className={`transition-colors ${
                  index % 2 === 0
                    ? 'bg-white hover:bg-background/50'
                    : 'bg-background hover:bg-background-200'
                }`}
              >
                {/* Image */}
                <td className="px-6 py-4">
                  {getImageUrl(prompt.image) ? (
                    <img
                      src={getImageUrl(prompt.image)}
                      alt="Prompt preview"
                      className="w-16 h-12 rounded-lg object-cover border border-primary/10 opacity-50 grayscale"
                      onError={(e) => {
                        e.currentTarget.src = '';
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-16 h-12 rounded-lg bg-background border border-primary/10 flex items-center justify-center opacity-50">
                      <Icons.images size={20} className="text-secondary/50" />
                    </div>
                  )}
                </td>

                {/* Title */}
                <td className="px-6 py-4">
                  <div className="max-w-xs">
                    <p className="text-sm text-secondary font-semibold line-clamp-2" title={prompt.title || 'Untitled'}>
                      {prompt.title || 'Untitled'}
                    </p>
                  </div>
                </td>

                {/* Deleted At */}
                <td className="px-6 py-4 text-sm text-secondary">
                  {formatTimestamp(prompt.deletedAt)}
                </td>

                {/* Deleted By */}
                <td className="px-6 py-4 text-sm text-primary">
                  {prompt.deletedBy ? (
                    <UserCell
                      user={userCache[prompt.deletedBy] || null}
                      timestamp={null}
                      formatTimestamp={formatTimestamp}
                    />
                  ) : (
                    <span className="text-secondary text-xs">Unknown Admin</span>
                  )}
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onView(prompt)}
                      className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                      title="View Details"
                    >
                      <Icons.eye size={18} />
                    </button>
                    <button
                      onClick={() => onRestore(prompt)}
                      className="p-2 text-white bg-green-500 hover:bg-green-600 rounded-md transition-all cursor-pointer"
                      title="Restore Prompt"
                    >
                      <Icons.refresh size={18} />
                    </button>
                    <button
                      onClick={() => onPermanentDelete(prompt)}
                      className="p-2 text-white bg-red-500 hover:bg-red-600 rounded-md transition-all cursor-pointer"
                      title="Permanently Delete"
                    >
                      <Icons.trash size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
