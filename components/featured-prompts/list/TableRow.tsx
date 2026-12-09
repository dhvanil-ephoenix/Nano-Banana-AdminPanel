import { Icons } from '@/config/icons';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';
import { User } from '@/lib/types/user.types';
import { Category } from '@/lib/types/category.types';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';
import { getImageUrl } from '@/lib/utils/image.utils';
import { TableColumn } from '@/lib/types/table.types';
import UserCell from '@/components/prompts/list/UserCell';

interface TableRowProps {
  prompt: FeaturedPrompt;
  index: number;
  userCache: Record<string, User>;
  categoryCache: Record<string, Category>;
  formatTimestamp: (timestamp: any) => string | null;
  onView: (prompt: FeaturedPrompt) => void;
  onEdit: (prompt: FeaturedPrompt) => void;
  onDelete: (prompt: FeaturedPrompt) => void;
  onToggleActive: (promptId: string, isActive: boolean) => void;
  onTryPrompt: (prompt: FeaturedPrompt) => void;
  columns: TableColumn[];
}

export default function TableRow({
  prompt,
  index,
  userCache,
  categoryCache,
  formatTimestamp,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
  onTryPrompt,
  columns,
}: TableRowProps) {
  return (
    <tr
      className={`transition-colors ${index % 2 === 0
          ? 'bg-white hover:bg-background/50'
          : 'bg-background hover:bg-background-200'
        }`}
    >
      {columns.filter(col => col.isVisible).map(col => {
        switch (col.id) {
          case 'order':
            return (
              <td key={col.id} className="px-6 py-4">
                <span className="inline-flex items-center text-sm font-bold text-primary">
                  {prompt.order ?? 0}
                </span>
              </td>
            );
          case 'image': {
            if (prompt.isCategory && prompt.categoryId) {
              const category = categoryCache[prompt.categoryId];
              return (
                <td key={col.id} className="px-6 py-4">
                  <div className="w-16 h-12 rounded-lg bg-background border border-primary/10 flex flex-col items-center justify-center overflow-hidden">
                    {category && category.iconImage ? (
                      <img
                        src={category.iconImage}
                        alt={category.name || "Category icon"}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : null}
                    <Icons.folder size={20} className={`text-secondary/50 ${category?.iconImage ? 'hidden' : ''}`} />
                  </div>
                </td>
              );
            }

            return (
              <td key={col.id} className="px-6 py-4">
                {getImageUrl(prompt.image) ? (
                  <img
                    src={getImageUrl(prompt.image)}
                    alt="Prompt preview"
                    className="w-16 h-12 rounded-lg object-cover border border-primary/10"
                    onError={(e) => {
                      e.currentTarget.src = '';
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-16 h-12 rounded-lg bg-background border border-primary/10 flex items-center justify-center">
                    <Icons.images size={20} className="text-secondary/50" />
                  </div>
                )}
              </td>
            );
          }
          case 'title': {
            if (prompt.isCategory && prompt.categoryId) {
              const category = categoryCache[prompt.categoryId];
              return (
                <td key={col.id} className="px-6 py-4">
                  <div className="max-w-xs">
                    <p className="text-sm text-primary font-semibold line-clamp-2" title={category?.name || 'Category Link'}>
                      {category?.name || 'Category Link'}
                    </p>
                    <span className="text-xs text-accent mt-0.5 inline-block font-medium">
                      Category Link
                    </span>
                  </div>
                </td>
              );
            }

            return (
              <td key={col.id} className="px-6 py-4">
                <div className="max-w-xs">
                  <p className="text-sm text-primary font-semibold line-clamp-2" title={prompt.title || 'Untitled'}>
                    {prompt.title || 'Untitled'}
                  </p>
                </div>
              </td>
            );
          }
          case 'model':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary">
                {prompt.preferredModel?.provider && prompt.preferredModel?.model ? (
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{getProviderLabel(prompt.preferredModel.provider)}</span>
                    <span className="text-xs text-secondary flex items-center gap-1">
                      <Icons.cornerDownRight size={12} />
                      {getModelLabel(prompt.preferredModel.provider, prompt.preferredModel.model)}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-secondary">Using Default</span>
                )}
              </td>
            );

          case 'likes':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary">
                {prompt.isCategory ? (
                  <span className="text-secondary">-</span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-primary">
                    {prompt.likesCount || 0}
                  </span>
                )}
              </td>
            );
          case 'isActive':
            return (
              <td key={col.id} className="px-6 py-4">
                <button
                  onClick={() => onToggleActive(prompt.id, prompt.isActive ?? true)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    (prompt.isActive ?? true) ? 'bg-accent' : 'bg-secondary/20'
                  }`}
                  title={(prompt.isActive ?? true) ? 'Deactivate' : 'Activate'}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      (prompt.isActive ?? true) ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </td>
            );
          case 'createdBy':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary">
                <UserCell
                  user={userCache[prompt.createdBy] || null}
                  timestamp={prompt.createdAt}
                  formatTimestamp={formatTimestamp}
                />
              </td>
            );
          case 'updatedBy':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary">
                {prompt.updatedBy ? (
                  <UserCell
                    user={userCache[prompt.updatedBy] || null}
                    timestamp={prompt.updatedAt}
                    formatTimestamp={formatTimestamp}
                  />
                ) : (
                  <span className="text-secondary text-xs">Not updated</span>
                )}
              </td>
            );
          case 'actions':
            return (
              <td key={col.id} className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  {!prompt.isCategory && (
                    <button
                      onClick={() => onTryPrompt(prompt)}
                      className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
                      title="Try Prompt"
                      >
                      <Icons.wand size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => onView(prompt)}
                    className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                    title="View"
                    >
                    <Icons.eye size={18} />
                  </button>
                  <button
                    onClick={() => onEdit(prompt)}
                    className="p-2 text-white bg-secondary/80 hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
                    title="Edit"
                  >
                    <Icons.edit size={18} />
                  </button>
                  <button
                    onClick={() => onDelete(prompt)}
                    className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
                    title="Delete"
                  >
                    <Icons.trash size={18} />
                  </button>
                </div>
              </td>
            );
          default:
            return <td key={col.id} className="px-6 py-4"></td>;
        }
      })}
    </tr>
  );
}
