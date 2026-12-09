import { Icons } from '@/config/icons';
import { Prompt } from '@/lib/types/prompt.types';
import { User } from '@/lib/types/user.types';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';
import { getImageUrl } from '@/lib/utils/image.utils';
import UserCell from './UserCell';
import { TableColumn } from '@/lib/types/table.types';

interface TableRowProps {
  prompt: Prompt;
  index: number;
  userCache: Record<string, User>;
  getCategoryName: (categoryId: string) => string;
  getSubcategoryName: (categoryId: string, subcategoryId: string) => string;
  formatTimestamp: (timestamp: any) => string | null;
  onView: (prompt: Prompt) => void;
  onEdit: (prompt: Prompt) => void;
  onDelete: (prompt: Prompt) => void;
  onToggleTrending: (promptId: string, isTrending: boolean) => void;
  onToggleShuffleLock: (promptId: string, currentStatus: boolean) => void;
  onUpdateOrder: (promptId: string, newOrder: number) => void;
  onTryPrompt: (prompt: Prompt) => void;
  columns: TableColumn[];
}

export default function TableRow({
  prompt,
  index,
  userCache,
  getCategoryName,
  getSubcategoryName,
  formatTimestamp,
  onView,
  onEdit,
  onDelete,
  onToggleTrending,
  onToggleShuffleLock,
  onUpdateOrder,
  onTryPrompt,
  columns,
}: TableRowProps) {
  const isColVisible = (id: string) => columns.find(c => c.id === id)?.isVisible;

  return (
    <tr
      className={`transition-colors ${index % 2 === 0
          ? 'bg-white hover:bg-background/50'
          : 'bg-background hover:bg-background-200'
        }`}
    >
      {columns.filter(col => col.isVisible).map(col => {
        switch (col.id) {
          case 'image':
            return (
              <td key={col.id} className="px-6 py-4">
                {getImageUrl(prompt.image) ? (
                  <img
                    src={getImageUrl(prompt.image)}
                    alt="Prompt preview"
                    className="w-24 h-16 rounded-lg object-cover border border-primary/10"
                    onError={(e) => {
                      e.currentTarget.src = '';
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="h-16 rounded-lg bg-background border border-primary/10 flex items-center justify-center">
                    <Icons.images size={24} className="text-secondary/50" />
                  </div>
                )}
              </td>
            );

          case 'title':
            return (
              <td key={col.id} className="px-6 py-4">
                <div className="max-w-xs">
                  <p className="text-sm text-primary font-semibold line-clamp-2" title={prompt.title || 'Untitled'}>
                    {prompt.title || 'Untitled'}
                  </p>
                </div>
              </td>
            );

          case 'category':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary">
                <div className="flex flex-col gap-1">
                  <span className="font-medium">{getCategoryName(prompt.categoryId)}</span>
                  <span className="text-xs text-secondary flex items-center gap-1">
                    <Icons.cornerDownRight size={12} />
                    {getSubcategoryName(prompt.categoryId, prompt.subCategoryId)}
                  </span>
                </div>
              </td>
            );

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

          case 'trending':
            return (
              <td key={col.id} className="px-6 py-4">
                <button
                  onClick={() => onToggleTrending(prompt.id, prompt.isTrending)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
                    prompt.isTrending ? 'bg-accent' : 'bg-primary/20'
                  }`}
                  role="switch"
                  aria-checked={prompt.isTrending}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      prompt.isTrending ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </td>
            );

          case 'shuffleLock': {
            const currentOrder = prompt.order?.current ?? prompt.order?.default ?? 0;
            return (
              <td key={col.id} className="px-6 py-4">
                <div className="flex flex-col gap-1 items-start">
                  <button
                    onClick={() => onToggleShuffleLock(prompt.id, prompt.shuffleLock || false)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 ${
                      prompt.shuffleLock ? 'bg-accent' : 'bg-primary/20'
                    }`}
                    role="switch"
                    aria-checked={prompt.shuffleLock || false}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        prompt.shuffleLock ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[10px] text-secondary font-medium">Order:</span>
                    <input
                      type="number"
                      defaultValue={currentOrder}
                      title="Manually set this prompt's display order"
                      onBlur={(e) => {
                        const newValue = parseInt(e.target.value, 10);
                        if (isNaN(newValue)) {
                          e.target.value = String(currentOrder);
                          return;
                        }
                        onUpdateOrder(prompt.id, newValue);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.currentTarget.blur();
                        }
                      }}
                      className="w-14 px-1.5 py-0.5 text-[10px] text-center text-primary font-medium bg-secondary/10 border border-transparent rounded-full focus:outline-none focus:ring-1 focus:ring-accent focus:bg-white focus:border-accent/30 cursor-text"
                    />
                  </div>
                </div>
              </td>
            );
          }

          case 'likes':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-medium">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-accent/20 text-primary">
                  {prompt.likesCount || 0}
                </span>
              </td>
            );

          case 'searches':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-medium">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary/20 text-primary">
                  {prompt.searchCount || 0}
                </span>
              </td>
            );

          case 'createdBy':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-medium">
                <UserCell
                  user={userCache[prompt.createdBy] || null}
                  timestamp={prompt.createdAt}
                  formatTimestamp={formatTimestamp}
                />
              </td>
            );

          case 'updatedBy':
            return (
              <td key={col.id} className="px-6 py-4 text-sm text-primary font-medium">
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
                  <button
                    onClick={() => onTryPrompt(prompt)}
                    className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
                    title="Try Prompt"
                  >
                    <Icons.wand size={18} />
                  </button>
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
            return null;
        }
      })}
    </tr>
  );
}
