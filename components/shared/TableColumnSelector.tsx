import { Icons } from '@/config/icons';
import { useState, useRef, useEffect } from 'react';
import { TableColumn } from '@/lib/types/table.types';

interface TableColumnSelectorProps {
  columns: TableColumn[];
  onToggle: (columnId: string) => void;
  onReset?: () => void;
}

export default function TableColumnSelector({ columns, onToggle, onReset }: TableColumnSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const configurableColumns = columns.filter((col) => !col.isFixed);

  if (configurableColumns.length === 0) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 border border-primary/20 text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all focus:outline-none focus:ring-2 focus:ring-accent"
        title="Select Columns"
      >
        <Icons.columns size={18} />
        <span>Columns</span>
        <Icons.chevronDown size={16} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-primary/10 z-20 py-2">
          <div className="px-4 py-2 text-xs font-semibold text-secondary uppercase tracking-wider border-b border-primary/10 flex justify-between items-center">
            <span>Visible Columns</span>
            {onReset && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onReset();
                }}
                className="text-accent hover:text-accent/80 normal-case flex items-center transition-colors cursor-pointer mr-2"
                title="Reset to default"
              >
                <Icons.rotateCcw size={18} />
              </button>
            )}
          </div>
          <div className="max-h-60 overflow-y-auto">
            {configurableColumns.map((col) => (
              <button
                key={col.id}
                onClick={() => onToggle(col.id)}
                className="w-full px-4 py-2 flex items-center justify-between text-sm text-primary hover:bg-background transition-colors cursor-pointer"
              >
                <span>{col.label}</span>
                <div
                  className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    col.isVisible
                      ? 'bg-accent border-accent text-white'
                      : 'border-primary/20 bg-transparent'
                  }`} 
                >
                  {col.isVisible && <Icons.check size={14} />}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
