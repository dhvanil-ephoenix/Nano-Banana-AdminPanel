import { Icons } from '@/config/icons';
import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';

interface TrashStatsCardsProps {
  prompts: FeaturedPrompt[];
}

export default function TrashStatsCards({ prompts }: TrashStatsCardsProps) {
  const totalPrompts = prompts.length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white p-4 rounded-lg border border-primary/10 flex items-center gap-4">
        <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
          <Icons.trash size={24} className="text-accent" />
        </div>
        <div>
          <p className="text-sm text-secondary font-body">Items in Trash</p>
          <p className="text-2xl font-bold text-primary font-heading">{totalPrompts}</p>
        </div>
      </div>
    </div>
  );
}
