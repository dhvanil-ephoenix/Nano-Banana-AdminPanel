import React, { useState } from 'react';
import { Icons } from '@/config/icons';
import { DataType } from '@/lib/types/featured-prompt.types';

interface TypedInputProps {
  type: DataType;
  value: any;
  onChange: (val: any) => void;
  placeholder?: string;
  className?: string;
}

export default function TypedInput({ type, value, onChange, placeholder, className = '' }: TypedInputProps) {
  const [tagInput, setTagInput] = useState('');

  // Ensure we don't crash on undefined
  const safeValue = value ?? '';

  if (type === 'boolean') {
    const isChecked = !!value;
    return (
      <div className="flex items-center h-full pt-1 -mt-3">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={isChecked}
            onChange={(e) => onChange(e.target.checked)}
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
          <span className="ml-3 text-sm font-medium text-primary">
            {isChecked ? 'True' : 'False'}
          </span>
        </label>
      </div>
    );
  }

  if (type === 'number') {
    return (
      <input
        type="number"
        value={safeValue}
        onChange={(e) => {
          const val = e.target.value;
          onChange(val === '' ? '' : Number(val));
        }}
        placeholder={placeholder || 'e.g. 123'}
        className={className}
      />
    );
  }

  if (type === 'color') {
    return (
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={typeof safeValue === 'string' && safeValue.startsWith('#') ? safeValue : '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 p-1 rounded cursor-pointer border border-primary/10"
        />
        <input
          type="text"
          value={safeValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#ffffff"
          className={`flex-1 ${className}`}
        />
      </div>
    );
  }

  if (type === 'array') {
    const tags: string[] = Array.isArray(value) ? value : [];

    const handleAddTag = (e?: React.MouseEvent) => {
      e?.preventDefault();
      if (!tagInput.trim()) return;

      // Exact 1:1 logic: Split by comma or # and clean up
      const newTags = tagInput
        .split(/[,#]/)
        .map(tag => tag.trim())
        .filter(tag => tag !== '');

      if (newTags.length > 0) {
        // Merge unique tags
        onChange([...new Set([...tags, ...newTags])]);
        setTagInput('');
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleAddTag();
      }
    };

    const removeTag = (tagToRemove: string) => {
      onChange(tags.filter(t => t !== tagToRemove));
    };

    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || 'Enter values (# or comma separated) and press Enter...'}
            className={`flex-1 ${className}`}
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-3 py-2 bg-primary/5 text-primary rounded-lg font-semibold hover:bg-primary/10 transition-all text-xs"
          >
            Add
          </button>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border bg-accent/10 text-accent border-accent/20"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-red-500 transition-colors opacity-70 hover:opacity-100"
                >
                  <Icons.x size={12} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Default: string
  return (
    <input
      type="text"
      value={safeValue}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || 'e.g. text'}
      className={className}
    />
  );
}
