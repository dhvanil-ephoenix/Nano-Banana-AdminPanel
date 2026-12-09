'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Icons } from '@/config/icons';
import { TagNodeData } from '@/lib/types/visuals.types';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';

function TagNode({ data }: NodeProps<TagNodeData>) {
  const { label, isUnique, promptCount } = data;

  return (
    <div
      style={{
        height: VISUALS_CONFIG.NODE_SIZES.tag.height,
      }}
      className={`
        rounded-sm border shadow-sm px-3 flex items-center gap-2 transition-all duration-300 w-fit whitespace-nowrap
        ${
          isUnique
            ? 'bg-red-50 border-red-200 text-red-600 shadow-red-100/50'
            : 'bg-accent/10 border-accent/30 text-accent shadow-accent/10'
        }
      `}
    >
      <Icons.wand size={12} className={isUnique ? 'text-red-500' : 'text-accent'} />
      <div className="flex-1 min-w-0">
        <p className="font-body font-bold text-[10px] tracking-wider">
          {label}
        </p>
      </div>
      <div 
        className={`
          flex items-center justify-center min-w-[18px] h-[18px] rounded-full text-[9px] font-bold
          ${isUnique ? 'bg-red-200/50 text-red-700' : 'bg-accent/20 text-accent'}
        `}
      >
        {promptCount}
      </div>

      {/* Connection Handles for Vertical Spine (Both on Left) */}
      <Handle
        type="target"
        position={Position.Left}
        id="tags-target"
        className="!bg-current !border-none !w-2 !h-2 !pointer-events-none"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="tags-source"
        className="!bg-current !border-none !w-2 !h-2 !pointer-events-none"
      />
    </div>
  );
}

export default memo(TagNode);
