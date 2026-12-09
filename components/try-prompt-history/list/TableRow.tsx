import { Icons } from '@/config/icons';
import { TryPromptGeneration } from '@/lib/types/try-prompt-generation.types';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';
import { useState } from 'react';

interface TableRowProps {
  generation: TryPromptGeneration;
  index: number;
  formatTimestamp: (timestamp: any) => string | null;
  getStatusColor: (status: string) => string;
  getStatusBadge: (status: string) => string;
  onView: (generation: TryPromptGeneration) => void;
  onDelete: (generation: TryPromptGeneration) => void;
}

export default function TableRow({
  generation,
  index,
  formatTimestamp,
  getStatusColor,
  getStatusBadge,
  onView,
  onDelete,
}: TableRowProps) {
  const [showImageModal, setShowImageModal] = useState(false);

  const sourceHref = generation.promptId
    ? generation.sourceType === 'featured-prompt'
      ? `/featured-prompts/view/${generation.promptId}`
      : `/prompts/view/${generation.promptId}`
    : null;

  return (
    <>
      <tr
        className={`transition-colors ${
          index % 2 === 0 ? 'bg-white hover:bg-background/50' : 'bg-background hover:bg-background-200'
        }`}
      >
        {/* Output Image Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          {generation.outputImageUrl && generation.status === 'success' ? (
            <div className="relative group cursor-pointer" onClick={() => setShowImageModal(true)}>
              <img
                src={generation.outputImageUrl}
                alt="Generated"
                className="w-20 h-16 rounded-lg object-cover border border-primary/10 hover:scale-105 transition-transform"
              />
              <div className="absolute w-20 h-16 inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                <Icons.eye size={20} className="text-white" />
              </div>
            </div>
          ) : (
            <div className="w-20 h-16 rounded-lg bg-secondary/10 flex items-center justify-center border border-primary/10">
              <Icons.images size={24} className="text-secondary/40" />
            </div>
          )}
        </td>

        {/* Prompt Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          <p className="font-semibold line-clamp-1 max-w-xs">{generation.promptTitle || 'Untitled'}</p>
          <p className="text-secondary line-clamp-1 max-w-xs text-xs mt-0.5">{generation.promptText}</p>
        </td>

        {/* Tested By Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          <p className="font-medium">{generation.testedByName || 'Unknown'}</p>
          <p className="text-secondary text-xs">{generation.testedByEmail || ''}</p>
        </td>

        {/* Model Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          <p>{getProviderLabel(generation.provider)}</p>
          <p className="text-secondary text-xs">{getModelLabel(generation.provider, generation.model)}</p>
        </td>

        {/* Input Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          {generation.inputImages && generation.inputImages.length > 0 ? (
            <span className="inline-flex items-center gap-1 text-xs text-primary">
              <Icons.images size={14} /> {generation.inputImages.length} from Album
            </span>
          ) : generation.hasTemporaryInput ? (
            <span className="inline-flex items-center gap-1 text-xs text-secondary italic">
              <Icons.upload size={14} /> Temporary (not stored)
            </span>
          ) : (
            <span className="text-xs text-secondary/50">None</span>
          )}
        </td>

        {/* Status Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(
              generation.status
            )}`}
          >
            {generation.status === 'success' && <Icons.check size={14} className="mr-1" />}
            {generation.status === 'error' && <Icons.x size={14} className="mr-1" />}
            {getStatusBadge(generation.status)}
          </span>
        </td>

        {/* Created At Column */}
        <td className="px-6 py-4 text-sm text-primary font-body">
          <span className="text-sm">{formatTimestamp(generation.createdAt)}</span>
        </td>

        {/* Actions Column */}
        <td className="px-6 py-4 text-right">
          <div className="flex items-center justify-end gap-2">
            {sourceHref && (
              <a
                href={sourceHref}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-primary bg-primary/10 hover:bg-primary/20 rounded-md transition-all cursor-pointer"
                title="View Original Prompt"
              >
                <Icons.fileText size={18} />
              </a>
            )}
            <button
              onClick={() => onView(generation)}
              className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
              title="View Details"
            >
              <Icons.eye size={18} />
            </button>
            <button
              onClick={() => onDelete(generation)}
              className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all cursor-pointer"
              title="Delete Record"
            >
              <Icons.trash size={18} />
            </button>
          </div>
        </td>
      </tr>

      {/* Image Modal */}
      {showImageModal && generation.outputImageUrl && (
        <tr>
          <td colSpan={8} className="p-0">
            <div
              className="fixed inset-0 bg-black/95 z-[2000] flex items-center justify-center p-4"
              onClick={() => setShowImageModal(false)}
            >
              <div className="relative w-full h-full flex items-center justify-center max-w-[95vw] max-h-[95vh]">
                <button
                  onClick={() => setShowImageModal(false)}
                  className="absolute top-4 right-4 p-3 text-white hover:text-accent transition-colors bg-black/50 rounded-lg backdrop-blur-sm z-10"
                >
                  <Icons.close size={32} />
                </button>
                <img
                  src={generation.outputImageUrl}
                  alt="Generated"
                  className="max-w-full max-h-full object-contain"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
