'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Icons } from '@/config/icons';
import { SubcategoryNodeData } from '@/lib/types/visuals.types';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';

function SubcategoryNode({ data }: NodeProps<SubcategoryNodeData>) {
  const { id, name, isActive, promptCount, isExpanded, onToggleExpand } = data;
  const isEmptySubcategory = promptCount === 0;

  return (
    <div
      style={{
        width: VISUALS_CONFIG.NODE_SIZES.subcategory.width,
        minHeight: VISUALS_CONFIG.NODE_SIZES.subcategory.height,
      }}
      className={`rounded-lg border shadow-md overflow-hidden flex flex-col justify-between ${
        isEmptySubcategory
          ? 'bg-red-200 border-red-200'
          : 'bg-secondary border-accent/25'
      }`}
    >
      {/* Content */}
      <div className="px-3 py-3 flex items-start gap-2 flex-1">
        <div
          className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${
            isEmptySubcategory ? 'bg-red-300/70' : 'bg-accent/20'
          }`}
        >
          <Icons.cornerDownRight
            size={12}
            className={isEmptySubcategory ? 'text-secondary/70' : 'text-accent'}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p
            className={`font-body font-semibold text-xs leading-snug line-clamp-2 ${
              isEmptySubcategory ? 'text-secondary' : 'text-background'
            }`}
            title={name}
          >
            {name}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            {/* Active badge */}
            <span className="flex items-center gap-1">
              <span
                className={`inline-block w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-400' : 'bg-red-400'
                  }`}
              />
              <span
                className={`font-body text-[9px] ${
                  isEmptySubcategory ? 'text-secondary/70' : 'text-background/50'
                }`}
              >
                {isActive ? 'Active' : 'Inactive'}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Footer bar — stats + expand toggle */}
      <div
        className={`px-3 py-1.5 flex items-center justify-between border-t ${
          isEmptySubcategory
            ? 'bg-red-400/40 border-red-400/50'
            : 'bg-primary/20 border-accent/10'
        }`}
      >
        <span
          className={`font-body text-[9px] flex items-center gap-1 ${
            isEmptySubcategory ? 'text-secondary/80' : 'text-background/70'
          }`}
        >
          <Icons.wand
            size={9}
            className={isEmptySubcategory ? 'text-secondary/70' : 'text-accent/70'}
          />
          {promptCount} prompts
        </span>

        {/* Expand / Collapse prompts button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand(id);
          }}
          disabled={isEmptySubcategory}
          className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[9px] font-semibold shadow-sm transition-all ${
            isEmptySubcategory
              ? 'cursor-not-allowed border-secondary/10 bg-red-200/60 text-secondary/60'
              : 'cursor-pointer'
          } ${isExpanded
              ? 'border-accent/60 bg-accent text-primary'
              : 'border-accent/30 bg-background/10 text-background hover:border-accent/50 hover:bg-accent/20'
            }`}
          title={isEmptySubcategory ? 'No prompts available' : isExpanded ? 'Collapse prompts' : 'Expand prompts'}
        >
          <Icons.wand
            size={10}
            className={
              isEmptySubcategory
                ? 'text-secondary/60'
                : isExpanded
                ? 'text-primary'
                : 'text-accent'
            }
          />
          <span>{isEmptySubcategory ? 'Empty' : isExpanded ? 'Hide' : 'Show'}</span>
          <Icons.chevronDown
            size={10}
            className={`transition-transform duration-200 ${
              isEmptySubcategory
                ? 'text-secondary/60'
                : isExpanded
                ? 'rotate-180 text-primary'
                : 'text-accent'
              }`}
          />
        </button>
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-accent !border-accent/50 !w-2.5 !h-2.5 !pointer-events-none"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-accent/60 !border-accent/30 !w-2.5 !h-2.5"
      />
    </div>
  );
}

export default memo(SubcategoryNode);
