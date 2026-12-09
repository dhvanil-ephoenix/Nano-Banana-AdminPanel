import { Icons } from '@/config/icons';

import { SortField } from '@/lib/hooks/useFeedbackGroupsList';
type SortOrder = 'asc' | 'desc';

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
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        onSort(field);
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            onMouseDown={(e) => e.preventDefault()}
            onPointerDown={(e) => e.preventDefault()}
            className="flex items-center gap-2 transition-all cursor-pointer group"
            style={{ outline: 'none', WebkitTapHighlightColor: 'transparent' }}
            tabIndex={-1}
        >
            <span>{label}</span>
            <div className="flex flex-col">
                <Icons.chevronUp
                    size={16}
                    className={`-mb-1 transition-all group-hover:scale-110 ${currentSortField === field && currentSortOrder === 'asc' ? 'text-accent' : 'text-secondary/30'
                        }`}
                />
                <Icons.chevronDown
                    size={16}
                    className={`-mt-1 transition-all group-hover:scale-110 ${currentSortField === field && currentSortOrder === 'desc' ? 'text-accent' : 'text-secondary/30'
                        }`}
                />
            </div>
        </button>
    );
}
