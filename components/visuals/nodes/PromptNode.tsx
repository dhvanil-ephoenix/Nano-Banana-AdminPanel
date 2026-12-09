'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Icons } from '@/config/icons';
import { PromptNodeData } from '@/lib/types/visuals.types';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';

function PromptNode({ data }: NodeProps<PromptNodeData>) {
  const { title, url, isTrending, tags, likesCount, searchCount } = data;

  return (
    <div
      style={{
        width: VISUALS_CONFIG.NODE_SIZES.prompt.width,
      }}
      className="bg-white rounded-lg border border-primary/10  overflow-hidden flex flex-col"
    >
      {/* Prompt image */}
      <div className="relative w-full h-[240px] bg-background flex-shrink-0">
        {url ? (
          <img
            src={url}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              const fallback = e.currentTarget.nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = 'flex';
            }}
          />
        ) : null}
        {/* Fallback placeholder */}
        <div
          className="absolute inset-0 bg-background flex items-center justify-center"
          style={{ display: url ? 'none' : 'flex' }}
        >
          <Icons.wand size={24} className="text-secondary/30" />
        </div>

        {/* Trending badge — overlaid on image */}
        {isTrending && (
          <span className="absolute top-1.5 right-1.5 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-accent text-primary font-body font-semibold text-[9px] ">
            <Icons.wand size={8} />
            Trending
          </span>
        )}
      </div>

      {/* Title & tags */}
      <div className="px-2.5 py-2 flex flex-col gap-1.5">
        <p
          className="text-primary font-body font-medium text-[10px] leading-snug line-clamp-2"
          title={title}
        >
          {title}
        </p>

        <div className="flex items-center gap-2 text-[8px] font-body text-secondary/80">
          <span className="flex items-center gap-1">
            <Icons.heart size={8} className="text-accent" />
            {likesCount}
          </span>
          <span className="flex items-center gap-1">
            <Icons.search size={8} className="text-accent" />
            {searchCount}
          </span>
        </div>

        {/* First 2 tags only */}
        {tags && tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 bg-accent/10 text-secondary font-body text-[8px] rounded-full"
              >
                {tag}
              </span>
            ))}
            {tags.length > 2 && (
              <span className="px-1.5 py-0.5 bg-background text-secondary/50 font-body text-[8px] rounded-full">
                +{tags.length - 2}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[9px] font-body text-secondary/50">
            No tags in this prompt
          </span>
        )}
      </div>

      {/* Handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-secondary/40 !border-secondary/20 !w-2 !h-2 !pointer-events-none"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-secondary/40 !border-secondary/20 !w-2 !h-2 !pointer-events-none"
      />
    </div>
  );
}

export default memo(PromptNode);
