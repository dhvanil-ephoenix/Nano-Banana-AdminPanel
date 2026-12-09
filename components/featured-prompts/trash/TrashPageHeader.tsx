import { Icons } from '@/config/icons';

interface TrashPageHeaderProps {
  totalPrompts: number;
}

export default function TrashPageHeader({ totalPrompts }: TrashPageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-4xl font-bold text-primary font-heading">
          Featured Prompts Trash
        </h1>
        <p className="text-secondary mt-2 font-body">
          Manage deleted featured prompts. You can restore them or delete them permanently.
        </p>
      </div>
    </div>
  );
}
