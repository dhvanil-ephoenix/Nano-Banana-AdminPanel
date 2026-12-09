import React from 'react';
import { Icons } from '@/config/icons';
import { ParameterType } from '@/lib/types/featured-prompt.types';

const TYPE_LABELS: Record<ParameterType, string> = {
  collection: 'Collection',
  dropdown: 'Dropdown',
  manual: 'Manual',
};

const TYPE_COLORS: Record<ParameterType, string> = {
  collection: 'bg-blue-100 text-blue-700 border-blue-200',
  dropdown: 'bg-purple-100 text-purple-700 border-purple-200',
  manual: 'bg-green-100 text-green-700 border-green-200',
};

const TYPE_ICONS: Record<ParameterType, React.ReactNode> = {
  collection: <Icons.columns size={12} />,
  dropdown: <Icons.chevronDown size={12} />,
  manual: <Icons.edit size={12} />,
};

interface TypeSelectorProps {
  value: ParameterType;
  onChange: (t: ParameterType) => void;
}

export default function TypeSelector({ value, onChange }: TypeSelectorProps) {
  const types: { type: ParameterType; desc: string }[] = [
    { type: 'collection', desc: 'Auto-match from user profile data' },
    { type: 'dropdown', desc: 'User picks from admin-defined list' },
    { type: 'manual', desc: 'User types or picks a value manually' },
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {types.map(({ type, desc }) => (
        <button
          key={type}
          type="button"
          onClick={() => onChange(type)}
          className={`p-3 rounded-lg text-left transition-all cursor-pointer ${value === type ? 'border-accent bg-accent/50' : 'border-primary/10 hover:border-primary/20 bg-white'
            }`}
        >
          <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border mb-1.5 ${TYPE_COLORS[type]}`}>
            {TYPE_ICONS[type]} {TYPE_LABELS[type]}
          </div>
          <p className="text-xs text-secondary font-body leading-tight">{desc}</p>
        </button>
      ))}
    </div>
  );
}
