'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/config/icons';
import { AlbumImage } from '@/lib/types/album.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface AlbumImageCardProps {
  image: AlbumImage;
  index: number;
  onDelete: (imageId: string, imageUrl: string) => void;
  onSelect?: (url: string) => void;
  isSelected?: boolean;
}

export default function AlbumImageCard({
  image,
  index,
  onDelete,
  onSelect,
  isSelected
}: AlbumImageCardProps) {
  const router = useRouter();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const imageUrl = getImageUrl(image.image);

  const formatSize = (bytes: number): string => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/album/edit/${image.id}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(image.id, imageUrl);
  };

  return (
    <div
      className={`
        group relative bg-white rounded-lg p-4 transition-all duration-200 border flex flex-col
        ${onSelect ? 'cursor-pointer hover:border-accent hover:shadow-md' : 'cursor-default border-primary/10 whitespace-normal'}
        ${isSelected ? 'border-accent ring-2 ring-accent/20' : 'border-primary/10'}
      `}
      onClick={() => onSelect?.(imageUrl)}
    >
      {/* Header with Label and Delete */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-primary font-body bg-accent/30 px-2 py-1 rounded-md">
            Album Image - {index + 1}
          </h3>
        </div>
        {!onSelect && (
          <button
            type="button"
            onClick={handleDelete}
            className="p-2 text-secondary hover:text-white hover:bg-secondary rounded-lg transition-all"
            title="Remove image"
          >
            <Icons.trash size={18} />
          </button>
        )}
      </div>

      {/* Banner Content (Image) */}
      <div className="flex-1 flex flex-col">
        {/* Image Display */}
        <div className="relative w-full h-96 rounded-lg overflow-hidden border border-primary/10 mb-3 aspect-video bg-background">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
            </div>
          )}
          {imageError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4">
              <Icons.alert size={28} className="text-secondary/40" />
              <p className="text-xs text-secondary/50 font-body text-center">Failed to load</p>
            </div>
          ) : (
            <>
              {/* Blurred Background */}
              <img
                src={imageUrl}
                alt=""
                className={`absolute inset-0 w-full h-full object-cover blur-md opacity-90 scale-110 transition-opacity duration-700 ${imageLoaded ? 'opacity-30' : 'opacity-0'}`}
                aria-hidden="true"
              />
              {/* Main Image */}
              <img
                src={imageUrl}
                alt={image.name}
                className={`relative z-10 w-full h-full object-contain transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setImageLoaded(true)}
                onError={() => { setImageError(true); setImageLoaded(true); }}
              />
            </>
          )}

          {/* Selected Overlay */}
          {isSelected && (
            <div className="absolute inset-0 bg-accent/20 flex items-center justify-center">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                <Icons.check size={20} className="text-white" />
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-primary font-body truncate" title={image.name}>
                {image.name}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-secondary font-body">
                  {formatSize(image.size)}
                </span>
                {image.tags && image.tags.length > 0 && (
                  <span className="text-[10px] text-accent font-medium px-1.5 py-0.5 bg-accent/10 rounded">
                    {image.tags.length} Tag{image.tags.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Edit Button - Only if NOT in selection mode */}
          {!onSelect && (
            <button
              type="button"
              onClick={handleEdit}
              className="w-full px-3 py-2 bg-accent/10 text-accent rounded-lg text-sm font-semibold hover:bg-accent/20 transition-all flex items-center justify-center gap-2"
            >
              <Icons.refresh size={16} />
              <span>Edit Details</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
