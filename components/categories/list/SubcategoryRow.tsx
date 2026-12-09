import { Icons } from '@/config/icons';
import { Subcategory } from '@/lib/types/category.types';
import { User } from '@/lib/types/user.types';
import { TableColumn } from '@/lib/types/table.types';
import UserCell from './UserCell';

interface SubcategoryRowProps {
  categoryId: string;
  subcategory: Subcategory;
  userCache: Record<string, User>;
  formatTimestamp: (timestamp: any) => string | null;
  onEdit: (categoryId: string, subcategoryId: string) => void;
  onDelete: (categoryId: string, subcategory: Subcategory) => void;
  onToggleActive: (categoryId: string, subcategory: Subcategory) => void;
  columns: TableColumn[];
}

export default function SubcategoryRow({
  categoryId,
  subcategory,
  userCache,
  formatTimestamp,
  onEdit,
  onDelete,
  onToggleActive,
  columns,
}: SubcategoryRowProps) {
  return (
    <tr className="bg-accent/10 hover:bg-accent/20 transition-colors border-l-4 border-accent">
      {columns.filter(col => col.isVisible).map(col => {
        switch (col.id) {
          case 'expand':
            return <td key={col.id} className="px-6 py-3 pl-10"></td>;
          case 'name':
            return (
              <td key={col.id} className="px-6 py-3 pl-10">
                <div className="flex items-center gap-2">
                  <Icons.cornerDownRight size={18} className="text-secondary" />
                  <span className="text-sm text-primary">
                    {subcategory.name}
                  </span>
                  <span className="text-xs text-secondary font-medium ml-2">
                    (Order: {subcategory.order})
                  </span>
                </div>
              </td>
            );
          case 'searches':
            return (
              <td key={col.id} className="px-6 py-3 pl-10 text-sm text-primary">
                {subcategory.searchCount}
              </td>
            );
          case 'subcategories':
            return (
              <td key={col.id} className="px-6 py-3 pl-10 text-sm text-secondary">
                -
              </td>
            );
          case 'status':
            return (
              <td key={col.id} className="px-6 py-3 pl-10">
                <button
                  onClick={() => onToggleActive(categoryId, subcategory)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${
                    subcategory.isActive !== false ? 'bg-accent' : 'bg-secondary/30'
                  }`}
                  title={subcategory.isActive !== false ? 'Active' : 'Inactive'}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      subcategory.isActive !== false ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </td>
            );
          case 'shuffleLock':
            return (
              <td key={col.id} className="px-6 py-3 pl-10 text-sm text-secondary">
                -
              </td>
            );
          case 'createdBy':
            return (
              <td key={col.id} className="px-6 py-3 pl-10 text-sm text-primary">
                <UserCell
                  user={userCache[subcategory.createdBy] || null}
                  timestamp={subcategory.createdAt}
                  formatTimestamp={formatTimestamp}
                />
              </td>
            );
          case 'updatedBy':
            return (
              <td key={col.id} className="px-6 py-3 pl-10 text-sm text-primary">
                {subcategory.updatedBy ? (
                  <UserCell
                    user={userCache[subcategory.updatedBy] || null}
                    timestamp={subcategory.updatedAt}
                    formatTimestamp={formatTimestamp}
                  />
                ) : (
                  <span className="text-secondary text-xs">Not updated</span>
                )}
              </td>
            );
          case 'actions':
            return (
              <td key={col.id} className="px-6 py-3 pr-10 text-right">
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => onEdit(categoryId, subcategory.id)}
                    className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
                    title="Edit"
                  >
                    <Icons.edit size={18} />
                  </button>
                  <button
                    onClick={() => onDelete(categoryId, subcategory)}
                    className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
                    title="Delete"
                  >
                    <Icons.trash size={18} />
                  </button>
                </div>
              </td>
            );
          default:
            return <td key={col.id} className="px-6 py-3 pl-10"></td>;
        }
      })}
    </tr>
  );
}
