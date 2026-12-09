'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Icons } from '@/config/icons';
import { CategoryNodeData } from '@/lib/types/visuals.types';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';

function CategoryNode({ data }: NodeProps<CategoryNodeData>) {
  const { name, iconImage, isActive, subcategoryCount, promptCount, isExpanded, onToggleExpand, id } = data;
  const isEmptyCategory = subcategoryCount === 0;

  return (
    <div
      style={{
        width: VISUALS_CONFIG.NODE_SIZES.category.width,
        minHeight: VISUALS_CONFIG.NODE_SIZES.category.height,
      }}
      className={`rounded-xl border shadow-lg overflow-hidden flex flex-col ${
        isEmptyCategory
          ? 'bg-red-200 border-red-200'
          : 'bg-primary border-accent/30'
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 flex-1">
        {/* Category Icon */}
        <div className="flex-shrink-0">
          {iconImage ? (
            <img
              src={iconImage}
              alt={name}
              className="w-10 h-10 rounded-sm object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center"
            style={{ display: iconImage ? 'none' : 'flex' }}
          >
            <Icons.categories size={18} className="text-accent" />
          </div>
        </div>

        {/* Name & Status */}
        <div className="flex-1 min-w-0">
          <p
            className={`font-heading font-semibold text-md leading-tight truncate ${
              isEmptyCategory ? 'text-secondary' : 'text-background'
            }`}
            title={name}
          >
            {name}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <span
              className={`inline-block w-2 h-2 rounded-full flex-shrink-0 ${isActive ? 'bg-green-400' : 'bg-red-400'
                }`}
            />
            <span
              className={`font-body text-[10px] ${
                isEmptyCategory ? 'text-secondary/70' : 'text-background/50'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      {/* Footer bar — stats + expand toggle */}
      <div
        className={`px-4 py-2 flex items-center justify-between border-t ${
          isEmptyCategory
            ? 'bg-red-400/40 border-red-400/50'
            : 'bg-primary/60 border-accent/20'
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`font-body text-[10px] flex items-center gap-1 ${
              isEmptyCategory ? 'text-secondary/80' : 'text-background/70'
            }`}
          >
            <Icons.categories
              size={10}
              className={isEmptyCategory ? 'text-secondary/70' : 'text-accent'}
            />
            {subcategoryCount} sub
          </span>
          <span
            className={`font-body text-[10px] flex items-center gap-1 ${
              isEmptyCategory ? 'text-secondary/80' : 'text-background/70'
            }`}
          >
            <Icons.wand
              size={10}
              className={isEmptyCategory ? 'text-secondary/70' : 'text-accent'}
            />
            {promptCount} prompts
          </span>
        </div>

        {/* Expand / Collapse prompts button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand(id);
          }}
          disabled={isEmptyCategory}
          className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-semibold shadow-sm transition-all ${
            isEmptyCategory
              ? 'cursor-not-allowed border-secondary/10 bg-red-200/60 text-secondary/60'
              : 'cursor-pointer'
          } ${isExpanded
              ? 'border-accent/60 bg-accent text-primary'
              : 'border-accent/30 bg-background/10 text-background hover:border-accent/50 hover:bg-accent/20'
            }`}
          title={isEmptyCategory ? 'No subcategories available' : isExpanded ? 'Collapse prompts' : 'Expand prompts'}
        >
          <Icons.wand
            size={11}
            className={
              isEmptyCategory
                ? 'text-secondary/60'
                : isExpanded
                ? 'text-primary'
                : 'text-accent'
            }
          />
          <span>{isEmptyCategory ? 'Empty' : isExpanded ? 'Hide' : 'Show'}</span>
          <Icons.chevronDown
            size={11}
            className={`transition-transform duration-200 ${
              isEmptyCategory
                ? 'text-secondary/60'
                : isExpanded
                ? 'rotate-180 text-primary'
                : 'text-accent'
              }`}
          />
        </button>
      </div>

      {/* React Flow connection handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-accent !border-accent/50 !w-3 !h-3 !pointer-events-none"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-accent !border-accent/50 !w-3 !h-3 !pointer-events-none"
      />
      <Handle
        type="source"
        id="tags-source"
        position={Position.Left}
        className="!opacity-0 !pointer-events-none"
      />
    </div>
  );
}

export default memo(CategoryNode);
