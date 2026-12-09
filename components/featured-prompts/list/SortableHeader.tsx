import { Icons } from '@/config/icons';
import { SortField, SortOrder } from '@/lib/hooks/useFeaturedPromptsList';

interface SortableHeaderProps {
  field: SortField;
  label: string;
  currentSortField: SortField;
  currentSortOrder: SortOrder;
  onSort: (field: SortField) => void;
}

export default function SortableHeader({
  field,
  label,
  currentSortField,
  currentSortOrder,
  onSort,
}: SortableHeaderProps) {
  const isActive = currentSortField === field;

  return (
    <button
      onClick={() => onSort(field)}
      className="flex items-center gap-1 group hover:text-accent transition-colors w-full text-left font-semibold"
    >
      <span>{label}</span>
      <span className="flex flex-col text-[10px] text-secondary opacity-50 group-hover:opacity-100 transition-opacity">
        <Icons.chevronUp 
          size={12} 
          className={`-mb-1 ${isActive && currentSortOrder === 'asc' ? 'text-accent opacity-100' : ''}`}
        />
        <Icons.chevronDown 
          size={12} 
          className={isActive && currentSortOrder === 'desc' ? 'text-accent opacity-100' : ''}
        />
      </span>
    </button>
  );
}
