'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icons } from '@/config/icons';
import { AlbumImage } from '@/lib/types/album.types';
import { getImageUrl } from '@/lib/utils/image.utils';
import AlbumImageCard from './AlbumImageCard';
import ConfirmModal from '../ConfirmModal';

interface AlbumGridProps {
  images: AlbumImage[];
  loading: boolean;
  uploading: boolean;
  onAddImage: (input: { file?: File, name: string, description?: string, tags?: string[] }) => Promise<void>;
  onDeleteImage: (imageId: string, imageUrl: string) => Promise<void>;
  onSelect?: (url: string) => void;
  selectedUrl?: string;
  isFiltered: boolean;
  onClearFilters: () => void;
  actualTotalCount: number;
}

export default function AlbumGrid({
  images,
  loading,
  uploading,
  onAddImage,
  onDeleteImage,
  onSelect,
  selectedUrl,
  isFiltered,
  onClearFilters,
  actualTotalCount,
}: AlbumGridProps) {
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; imageId: string; imageUrl: string } | null>(null);
  const router = useRouter();

  const handleDeleteClick = (imageId: string, imageUrl: string) => {
    setDeleteModal({ isOpen: true, imageId, imageUrl });
  };

  const handleConfirmDelete = async () => {
    if (deleteModal) {
      await onDeleteImage(deleteModal.imageId, deleteModal.imageUrl);
      setDeleteModal(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-accent/20 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-sm text-secondary font-body font-medium animate-pulse">Gathering your album...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Grid - Standardized to 1 column on mobile, 2 columns on desktop matching Banners */}
      {images.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {images.map((image, index) => (
            <AlbumImageCard
              key={image.id}
              image={image}
              index={index}
              onDelete={handleDeleteClick}
              onSelect={onSelect}
              isSelected={selectedUrl === getImageUrl(image.image)}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white rounded-lg border border-primary/10 p-12 text-center">
          {isFiltered ? (
            <>
              <Icons.search size={48} className="text-secondary/30 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-primary mb-2">No images found</h3>
              <p className="text-secondary mb-4">
                No images match your current filters. Try adjusting your search or filters.
              </p>
              <button
                onClick={onClearFilters}
                className="px-4 py-2 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all font-body"
              >
                Clear Filters
              </button>
            </>
          ) : (
            <>
              <Icons.images size={48} className="text-secondary/30 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-primary mb-2">No images yet</h3>
              <p className="text-secondary mb-6 font-body">
                There are no images in your album. Add your first image to get started.
              </p>
              <button
                onClick={() => router.push('/album/add')}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent text-primary rounded-lg font-bold hover:bg-accent/90 transition-all active:scale-95 shadow-lg shadow-accent/20"
              >
                <Icons.plus size={18} strokeWidth={3} />
                <span>Add Your First Image</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <ConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Image"
          message="Are you sure you want to delete this image from your album? This action cannot be undone."
          confirmText="Delete Image"
          type="danger"
        />
      )}
    </div>
  );
}
