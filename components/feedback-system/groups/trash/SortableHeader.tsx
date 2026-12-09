import { Icons } from '@/config/icons';
import { SortField, SortOrder } from '@/lib/hooks/useFeedbackGroupsTrash';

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
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.currentTarget.blur();
        onSort(field);
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            className="flex items-center gap-2 transition-all cursor-pointer group hover:text-accent focus:outline-none"
        >
            <span>{label}</span>
            <div className="flex flex-col">
                <Icons.chevronUp
                    size={14}
                    className={`-mb-1 transition-all ${currentSortField === field && currentSortOrder === 'asc'
                        ? 'text-accent'
                        : 'text-secondary/30 group-hover:text-secondary/50'
                        }`}
                />
                <Icons.chevronDown
                    size={14}
                    className={`-mt-1 transition-all ${currentSortField === field && currentSortOrder === 'desc'
                        ? 'text-accent'
                        : 'text-secondary/30 group-hover:text-secondary/50'
                        }`}
                />
            </div>
        </button>
    );
}
