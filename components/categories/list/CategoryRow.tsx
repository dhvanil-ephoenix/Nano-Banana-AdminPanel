import React from 'react';
import { Icons } from '@/config/icons';
import { Category } from '@/lib/types/category.types';
import { User } from '@/lib/types/user.types';
import { TableColumn } from '@/lib/types/table.types';
import { getImageUrl } from '@/lib/utils/image.utils';
import UserCell from './UserCell';
import SubcategoryRow from './SubcategoryRow';

interface CategoryRowProps {
  category: Category;
  index: number;
  isExpanded: boolean;
  userCache: Record<string, User>;
  formatTimestamp: (timestamp: any) => string | null;
  onToggle: (categoryId: string) => void;
  onView: (categoryId: string) => void;
  onEdit: (categoryId: string) => void;
  onDelete: (category: Category) => void;
  onToggleActive: (category: Category) => void;
  onToggleShuffleLock: (category: Category) => void;
  onToggleActiveSubcategory: (categoryId: string, subcategory: any) => void;
  onAddSubcategory: (categoryId: string) => void;
  onEditSubcategory: (categoryId: string, subcategoryId: string) => void;
  onDeleteSubcategory: (categoryId: string, subcategory: any) => void;
  columns: TableColumn[];
}

export default function CategoryRow({
  category,
  index,
  isExpanded,
  userCache,
  formatTimestamp,
  onToggle,
  onView,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleShuffleLock,
  onToggleActiveSubcategory,
  onAddSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
  columns,
}: CategoryRowProps) {
  const hasSubcategories = category.subcategories && category.subcategories.length > 0;

  return (
    <React.Fragment>
      {/* Category Row */}
      <tr
        className={`transition-colors ${
          index % 2 === 0
            ? 'bg-white hover:bg-background/50'
            : 'bg-background hover:bg-background-200'
        }`}
      >
        {columns.filter(col => col.isVisible).map(col => {
          switch (col.id) {
            case 'expand':
              return (
                <td key={col.id} className="px-6 py-4">
                  {hasSubcategories && (
                    <button
                      onClick={() => onToggle(category.id)}
                      className="p-1 hover:bg-accent/20 rounded transition-colors"
                    >
                      <Icons.chevronRight
                        size={18}
                        className={`transition-transform duration-200 ${
                          isExpanded ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  )}
                </td>
              );
            case 'name':
              return (
                <td key={col.id} className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {getImageUrl(category.image) ? (
                      <img
                        src={getImageUrl(category.image)}
                        alt={category.name}
                        className="w-10 h-10 rounded-lg object-cover border border-primary/10"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                          if (placeholder) placeholder.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div 
                      className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center"
                      style={{ display: getImageUrl(category.image) ? 'none' : 'flex' }}
                    >
                      <Icons.categories size={20} className="text-accent" />
                    </div>
                    <span className="font-semibold text-primary">
                      {category.name}
                    </span>
                  </div>
                </td>
              );
            case 'searches':
              return (
                <td key={col.id} className="px-6 py-4 text-sm text-primary">
                  {category.searchCount}
                </td>
              );
            case 'subcategories':
              return (
                <td key={col.id} className="px-6 py-4 text-sm text-primary">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-secondary/20 text-primary">
                    {category.subcategories?.length || 0}
                  </span>
                </td>
              );
            case 'status':
              return (
                <td key={col.id} className="px-6 py-4">
                  <button
                    onClick={() => onToggleActive(category)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${
                      category.isActive !== false ? 'bg-accent' : 'bg-secondary/30'
                    }`}
                    title={category.isActive !== false ? 'Active' : 'Inactive'}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        category.isActive !== false ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </td>
              );
            case 'shuffleLock':
              return (
                <td key={col.id} className="px-6 py-4">
                  <div className="flex flex-col gap-1 items-start">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleShuffleLock(category);
                      }}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 cursor-pointer ${
                        category.shuffleLock ? 'bg-accent' : 'bg-secondary/30'
                      }`}
                      title={category.shuffleLock ? 'Excluded from reshuffling' : 'Included in reshuffling'}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          category.shuffleLock ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="text-xs text-secondary font-medium">
                      Default: {category.defaultOrder ?? category.order}
                    </span>
                  </div>
                </td>
              );
            case 'createdBy':
              return (
                <td key={col.id} className="px-6 py-4 text-sm text-primary">
                  <UserCell
                    user={userCache[category.createdBy] || null}
                    timestamp={category.createdAt}
                    formatTimestamp={formatTimestamp}
                  />
                </td>
              );
            case 'updatedBy':
              return (
                <td key={col.id} className="px-6 py-4 text-sm text-primary">
                  {category.updatedBy ? (
                    <UserCell
                      user={userCache[category.updatedBy] || null}
                      timestamp={category.updatedAt}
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
                      onClick={() => onAddSubcategory(category.id)}
                      className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
                      title="Add Subcategory"
                    >
                      <Icons.plus size={18} />
                    </button>
                    <button
                      onClick={() => onView(category.id)}
                      className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                      title="View"
                    >
                      <Icons.eye size={18} />
                    </button>
                    <button
                      onClick={() => onEdit(category.id)}
                      className="p-2 text-primary bg-background hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10 cursor-pointer"
                      title="Edit"
                    >
                      <Icons.edit size={18} />
                    </button>
                    <button
                      onClick={() => onDelete(category)}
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

      {/* Subcategories Rows */}
      {isExpanded &&
        hasSubcategories &&
        category.subcategories!.map((subcategory) => (
          <SubcategoryRow
            key={`${category.id}-${subcategory.id}`}
            categoryId={category.id}
            subcategory={subcategory}
            userCache={userCache}
            formatTimestamp={formatTimestamp}
            onEdit={onEditSubcategory}
            onDelete={onDeleteSubcategory}
            onToggleActive={onToggleActiveSubcategory}
            columns={columns}
          />
        ))}
    </React.Fragment>
  );
}
