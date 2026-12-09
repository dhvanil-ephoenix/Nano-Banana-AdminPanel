import { Icons } from '@/config/icons';
import { useState } from 'react';

interface PageHeaderProps {
  onAddPrompt: () => void;
  onViewTrash: () => void;
  totalPrompts: number;
}

export default function PageHeader({ onAddPrompt, onViewTrash, totalPrompts }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-4xl font-bold text-primary font-heading">
          Featured Prompts
        </h1>
        <p className="text-secondary mt-2 font-body">
          Manage all featured AI prompts
        </p>
      </div>
      <div className="flex items-center gap-3">
        {/* View Trash Button */}
        <button
          onClick={onViewTrash}
          className="flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
        >
          <Icons.trash size={20} />
          <span>View Trash</span>
        </button>

        {/* Add Prompt Button */}
        <button
          onClick={onAddPrompt}
          className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
        >
          <Icons.plus size={20} />
          <span>Add Prompt</span>
        </button>
      </div>
    </div>
  );
}
