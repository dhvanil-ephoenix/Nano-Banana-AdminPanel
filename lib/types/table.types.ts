export interface TableColumn {
  id: string;
  label: string;
  isVisible: boolean;
  isFixed?: boolean; // If true, the column cannot be toggled off (e.g. Image, Title, Actions)
  widthClass?: string; // e.g. 'w-24'
  sortField?: string; // Used for SortableHeader
  align?: 'left' | 'center' | 'right';
}
