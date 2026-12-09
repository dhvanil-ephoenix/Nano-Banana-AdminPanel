'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { VISUALS_CONFIG } from '@/lib/config/visuals.config';

function RootNode({ data }: NodeProps) {
  const { iconImage } = data;

  return (
    <div
      style={{
        width: VISUALS_CONFIG.NODE_SIZES.root.width,
        height: VISUALS_CONFIG.NODE_SIZES.root.height,
      }}
      className="flex items-center justify-center pointer-events-auto"
    >
      {/* Circle Glow Effect */}
      <div className="absolute inset-0 bg-accent/20 rounded-sm blur-xl animate-pulse" />

      {/* Main Logo */}
      <div className="relative z-10 w-20 h-20 bg-primary rounded-sm shadow-2xl flex items-center justify-center overflow-hidden">
        {iconImage ? (
          <img
            src={iconImage}
            alt="Root Logo"
            className="w-full h-full object-cover p-1"
          />
        ) : (
          <span className="text-accent font-heading font-bold text-xl">FY</span>
        )}
      </div>

      {/* Source handle only (it's the root) */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-accent !border-accent/50 !w-4 !h-4 !pointer-events-none"
      />
    </div>
  );
}

export default memo(RootNode);
