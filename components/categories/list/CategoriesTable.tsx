import React from 'react';
import { Category } from '@/lib/types/category.types';
import { User } from '@/lib/types/user.types';
import { SortField, SortOrder } from '@/lib/hooks/useCategoriesList';
import { TableColumn } from '@/lib/types/table.types';
import SortableHeader from './SortableHeader';
import CategoryRow from './CategoryRow';

interface CategoriesTableProps {
  categories: Category[];
  userCache: Record<string, User>;
  expandedCategories: Set<string>;
  sortField: SortField;
  sortOrder: SortOrder;
  formatTimestamp: (timestamp: any) => string | null;
  onSort: (field: SortField) => void;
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

export default function CategoriesTable({
  categories,
  userCache,
  expandedCategories,
  sortField,
  sortOrder,
  formatTimestamp,
  onSort,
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
}: CategoriesTableProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-background border-b border-primary/10">
            <tr>
              {columns.filter(col => col.isVisible).map(col => (
                <th 
                  key={col.id} 
                  className={`${col.widthClass || ''} px-6 py-4 text-sm font-semibold text-primary font-body ${
                    col.align === 'right' ? 'text-right' : 
                    col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.sortField ? (
                    <SortableHeader
                      field={col.sortField as SortField}
                      label={col.label}
                      currentSortField={sortField}
                      currentSortOrder={sortOrder}
                      onSort={onSort}
                    />
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((category, index) => (
              <CategoryRow
                key={category.id}
                category={category}
                index={index}
                isExpanded={expandedCategories.has(category.id)}
                userCache={userCache}
                formatTimestamp={formatTimestamp}
                onToggle={onToggle}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleActive={onToggleActive}
                onToggleShuffleLock={onToggleShuffleLock}
                onToggleActiveSubcategory={onToggleActiveSubcategory}
                onAddSubcategory={onAddSubcategory}
                onEditSubcategory={onEditSubcategory}
                onDeleteSubcategory={onDeleteSubcategory}
                columns={columns}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
