'use client';

import { useEffect, useRef, useState } from 'react';
import { Icons } from '@/config/icons';
import {
  BannerPrompt,
} from '@/lib/types/app-settings.types';
import { Prompt } from '@/lib/types/prompt.types';
import PromptSelector from './PromptSelector';
import { getPromptById } from '@/lib/services/prompt.service';
import { getAllCategories } from '@/lib/services/category.service';
import { getImageUrl } from '@/lib/utils/image.utils';
import ImageCropper from '@/components/shared/ImageCropper';
import { useToast } from '@/components/shared/Toast';
import { ImageMap } from '@/lib/types/common.types';
import { deleteStoredImage } from '@/lib/utils/image-storage.client';
import ConfirmModal from '@/components/ConfirmModal';

interface BannerSettingsProps {
  banners: BannerPrompt[];
  isEditing: boolean;
  onChange: (banners: BannerPrompt[]) => void;
  onUploadCroppedImage: (file: File) => Promise<ImageMap>;
  onPersistBanners?: (banners: BannerPrompt[]) => Promise<void>;
}

interface BannerDisplay {
  promptId: string;
  promptTitle: string;
  promptImageUrl: string;
  categoryName: string;
  order: number;
  isDeleted?: boolean;
}

interface PendingPromptSelection {
  prompt: Prompt;
  categoryName: string;
  index: number;
}

function getCropProxyUrl(imageUrl: string): string {
  return `/api/download-image?url=${encodeURIComponent(imageUrl)}`;
}

export default function BannerSettings({
  banners,
  isEditing,
  onChange,
  onUploadCroppedImage,
  onPersistBanners,
}: BannerSettingsProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [showPromptSelector, setShowPromptSelector] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [bannerDisplayData, setBannerDisplayData] = useState<BannerDisplay[]>([]);
  const [loading, setLoading] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [pendingSelection, setPendingSelection] =
    useState<PendingPromptSelection | null>(null);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const { showToast } = useToast();
  const categoriesCacheRef = useRef<any[] | null>(null);

  useEffect(() => {
    syncBannerDisplayData();
  }, [banners]);

  const syncBannerDisplayData = async () => {
    if (!banners || banners.length === 0) {
      setBannerDisplayData([]);
      return;
    }

    const existingDisplayMap = new Map(
      bannerDisplayData.map((item) => [item.promptId, item])
    );
    const missingBanners = banners.filter(
      (banner) => !existingDisplayMap.has(banner.promptId)
    );

    const nextDisplayDataFromCache = banners
      .map((banner) => {
        const existingItem = existingDisplayMap.get(banner.promptId);

        if (!existingItem) {
          return null;
        }

        return {
          ...existingItem,
          order: banner.order,
          promptImageUrl:
            getImageUrl(banner.image) || existingItem.promptImageUrl,
        };
      })
      .filter((item): item is BannerDisplay => Boolean(item));

    const isCacheAligned =
      nextDisplayDataFromCache.length === banners.length &&
      nextDisplayDataFromCache.every(
        (item, index) =>
          item.promptId === banners[index]?.promptId &&
          item.order === banners[index]?.order
      );

    if (isCacheAligned) {
      setBannerDisplayData(nextDisplayDataFromCache);
    }

    if (missingBanners.length === 0) {
      return;
    }

    try {
      setLoading(true);
      const categories =
        categoriesCacheRef.current || (await getAllCategories(false));
      categoriesCacheRef.current = categories;

      const fetchedDisplayData = await Promise.all(
        missingBanners.map(async (banner) => {
          try {
            const prompt = await getPromptById(banner.promptId);
            const bannerImageUrl =
              getImageUrl(banner.image) ||
              (prompt ? getImageUrl(prompt.image) : '');

            if (prompt && !prompt.isDeleted) {
              const category = categories.find((cat) => cat.id === prompt.categoryId);
              return {
                promptId: banner.promptId,
                promptTitle: prompt.title,
                promptImageUrl: bannerImageUrl,
                categoryName: category?.name || 'Unknown',
                order: banner.order,
                isDeleted: false,
              };
            }

            return {
              promptId: banner.promptId,
              promptTitle: 'Deleted Prompt',
              promptImageUrl: bannerImageUrl,
              categoryName: 'N/A',
              order: banner.order,
              isDeleted: true,
            };
          } catch (error) {
            console.error(`Error fetching prompt ${banner.promptId}:`, error);
            return {
              promptId: banner.promptId,
              promptTitle: 'Error Loading',
              promptImageUrl: '',
              categoryName: 'N/A',
              order: banner.order,
              isDeleted: false,
            };
          }
        })
      );

      const nextDisplayMap = new Map<string, BannerDisplay>();

      for (const banner of banners) {
        const existingItem = existingDisplayMap.get(banner.promptId);
        const fetchedItem = fetchedDisplayData.find(
          (item) => item.promptId === banner.promptId
        );
        const sourceItem = fetchedItem || existingItem;

        if (sourceItem) {
          nextDisplayMap.set(banner.promptId, {
            ...sourceItem,
            order: banner.order,
            promptImageUrl:
              getImageUrl(banner.image) || sourceItem.promptImageUrl,
          });
        }
      }

      setBannerDisplayData(Array.from(nextDisplayMap.values()));
    } catch (error) {
      console.error('Error fetching banner data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBanner = () => {
    setEditingIndex(null);
    setShowPromptSelector(true);
  };

  const handleChangeBanner = (index: number) => {
    setEditingIndex(index);
    setShowPromptSelector(true);
  };

  const handleRemoveBanner = (index: number) => {
    const previousBanners = [...banners];
    const previousDisplayData = [...bannerDisplayData];
    const newBanners = banners.filter((_, i) => i !== index);
    // Update order
    const reorderedBanners = newBanners.map((banner, idx) => ({
      ...banner,
      order: idx,
    }));
    onChange(reorderedBanners);

    // Update display data immediately
    const newDisplayData = bannerDisplayData.filter((_, i) => i !== index);
    const reorderedDisplayData = newDisplayData.map((banner, idx) => ({
      ...banner,
      order: idx,
    }));
    setBannerDisplayData(reorderedDisplayData);
    setDeleteIndex(null);

    if (onPersistBanners) {
      void onPersistBanners(reorderedBanners).catch((error) => {
        console.error('Error persisting banner removal:', error);
        onChange(previousBanners);
        setBannerDisplayData(previousDisplayData);
        showToast('Failed to remove banner. Please try again.', 'error');
      });
    }
  };

  const handlePromptSelect = async (prompt: Prompt) => {
    try {
      const promptImageUrl = getImageUrl(prompt.image);

      if (!promptImageUrl) {
        showToast('This prompt does not have an image to crop.', 'error');
        return;
      }

      const categories = await getAllCategories(false);
      const category = categories.find((cat) => cat.id === prompt.categoryId);
      setPendingSelection({
        prompt,
        categoryName: category?.name || 'Unknown',
        index: editingIndex !== null ? editingIndex : banners.length,
      });
      setCropImageSrc(getCropProxyUrl(promptImageUrl));
    } catch (error) {
      console.error('Error preparing banner image:', error);
      showToast('Failed to prepare banner image for cropping.', 'error');
    }
  };

  const buildTempFileName = (prompt: Prompt) => {
    const safeTitle = prompt.title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'banner';

    return `${safeTitle}_${prompt.id}.jpg`;
  };

  const handleCropComplete = async (croppedImageBlob: Blob) => {
    if (!pendingSelection) {
      return;
    }

    const fileName = buildTempFileName(pendingSelection.prompt);
    const croppedFile = new File([croppedImageBlob], fileName, {
      type: croppedImageBlob.type || 'image/jpeg',
    });
    let uploadedImage: ImageMap | null = null;

    try {
      uploadedImage = await onUploadCroppedImage(croppedFile);

      const draftBanner: BannerPrompt = {
        promptId: pendingSelection.prompt.id,
        order: pendingSelection.index,
        image: uploadedImage,
      };

      let nextBanners: BannerPrompt[];
      if (editingIndex !== null) {
        nextBanners = [...banners];
        nextBanners[editingIndex] = draftBanner;
      } else {
        nextBanners = [...banners, draftBanner];
      }

      const reorderedBanners = nextBanners.map((banner, idx) => ({
        ...banner,
        order: idx,
      }));

      onChange(reorderedBanners);

      if (onPersistBanners) {
        await onPersistBanners(reorderedBanners);
      }

      const newBannerDisplay: BannerDisplay = {
        promptId: pendingSelection.prompt.id,
        promptTitle: pendingSelection.prompt.title,
        promptImageUrl: getImageUrl(uploadedImage),
        categoryName: pendingSelection.categoryName,
        order: pendingSelection.index,
        isDeleted: false,
      };

      if (editingIndex !== null) {
        const newDisplayData = [...bannerDisplayData];
        newDisplayData[editingIndex] = newBannerDisplay;
        setBannerDisplayData(newDisplayData);
      } else {
        setBannerDisplayData([...bannerDisplayData, newBannerDisplay]);
      }

      setCropImageSrc(null);
      setPendingSelection(null);
      setEditingIndex(null);
      setShowPromptSelector(false);
    } catch (error) {
      if (uploadedImage) {
        try {
          await deleteStoredImage(uploadedImage);
        } catch (cleanupError) {
          console.error('Failed to cleanup uploaded banner image:', cleanupError);
        }
      }

      console.error('Error applying cropped banner image:', error);
      showToast('Failed to save cropped banner image.', 'error');
      throw error;
    }
  };

  const handleCropCancel = () => {
    setCropImageSrc(null);
    setPendingSelection(null);
    setEditingIndex(null);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (!isEditing) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (!isEditing || draggedIndex === null || draggedIndex === index) return;

    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (!isEditing || draggedIndex === null) return;
    if (draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const previousBanners = [...banners];
    const previousDisplayData = [...bannerDisplayData];
    const newBanners = [...banners];
    const draggedItem = newBanners[draggedIndex];
    newBanners.splice(draggedIndex, 1);
    newBanners.splice(index, 0, draggedItem);

    // Update order
    const reorderedBanners = newBanners.map((banner, idx) => ({
      ...banner,
      order: idx,
    }));

    onChange(reorderedBanners);

    // Update display data immediately
    const newDisplayData = [...bannerDisplayData];
    const draggedDisplayItem = newDisplayData[draggedIndex];
    newDisplayData.splice(draggedIndex, 1);
    newDisplayData.splice(index, 0, draggedDisplayItem);

    const reorderedDisplayData = newDisplayData.map((banner, idx) => ({
      ...banner,
      order: idx,
    }));
    setBannerDisplayData(reorderedDisplayData);

    setDraggedIndex(null);
    setDragOverIndex(null);

    if (onPersistBanners) {
      void onPersistBanners(reorderedBanners).catch((error) => {
        console.error('Error persisting banner order:', error);
        onChange(previousBanners);
        setBannerDisplayData(previousDisplayData);
        showToast('Failed to update banner order. Please try again.', 'error');
      });
    }
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const getSelectedPromptIds = () => {
    return banners
      .filter((_, index) => index !== editingIndex)
      .map((banner) => banner.promptId);
  };

  if (loading && banners.length > 0) {
    return (
      <div className="bg-background rounded-lg border border-primary/10 p-6">
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-background rounded-lg border border-primary/10 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
            <Icons.images size={20} className="text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-primary font-heading">
              Banner Images
            </h2>
            <p className="text-sm text-secondary font-body">
              Select prompts to display as banner images
            </p>
          </div>
        </div>

        {bannerDisplayData && bannerDisplayData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bannerDisplayData.map((banner, index) => (
              <div
                key={`${banner.promptId}-${index}`}
                draggable={isEditing}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`group relative bg-white rounded-lg p-4 transition-all duration-200 border flex flex-col ${isEditing ? 'cursor-move hover:border-accent hover:shadow-md' : 'cursor-default border-primary/10'
                  } ${draggedIndex === index ? 'opacity-40 scale-95' : 'opacity-100 scale-100'} ${dragOverIndex === index && draggedIndex !== index ? 'border-accent border-dashed bg-accent/5' : 'border-primary/10'
                  } ${banner.isDeleted ? 'opacity-60 border-red-300' : ''}`}
              >
                {/* Header with Drag Handle and Delete */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {isEditing && (
                      <div className="flex-shrink-0 p-1.5 bg-secondary/10 rounded-md group-hover:bg-accent/20 transition-colors">
                        <Icons.menu size={18} className="text-secondary group-hover:text-accent transition-colors" />
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-primary font-body bg-accent/30 px-2 py-1 rounded-md">
                        Banner {index + 1}
                      </h3>
                      {banner.isDeleted && (
                        <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded-full font-medium">
                          Deleted
                        </span>
                      )}
                    </div>
                  </div>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => setDeleteIndex(index)}
                      className="p-2 text-secondary hover:text-white hover:bg-secondary rounded-lg transition-all"
                      title="Remove banner"
                    >
                      <Icons.trash size={18} />
                    </button>
                  )}
                </div>

                {/* Banner Content */}
                <div className="flex-1 flex flex-col">
                  {/* Image */}
                  <div className="relative w-full h-96 rounded-lg overflow-hidden border border-primary/10 mb-3 bg-white flex items-center justify-center">
                    {banner.promptImageUrl ? (
                      <>
                        {/* Blurred Background */}
                        <img
                          src={banner.promptImageUrl}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover blur-md opacity-90 scale-110"
                          aria-hidden="true"
                        />
                        {/* Main Banner Image */}
                        <img
                          src={banner.promptImageUrl}
                          alt={banner.promptTitle}
                          className="relative z-10 max-w-full max-h-full object-contain"
                        />
                      </>
                    ) : (
                      <div className="flex items-center justify-center w-full h-full bg-secondary/5">
                        <Icons.images size={32} className="text-secondary/50" />
                      </div>
                    )}
                  </div>

                  {/* Prompt Info */}
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <Icons.images size={16} className="text-accent flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-primary font-body truncate">
                          {banner.promptTitle}
                        </p>
                        {banner.categoryName && (
                          <p className="text-xs text-secondary font-body">
                            {banner.categoryName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Change Button - Only in edit mode */}
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleChangeBanner(index)}
                        className="w-full px-3 py-2 bg-accent/10 text-accent rounded-lg text-sm font-semibold hover:bg-accent/20 transition-all flex items-center justify-center gap-2"
                      >
                        <Icons.refresh size={16} />
                        <span>Change Prompt</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Drag Indicator */}
                {isEditing && draggedIndex === index && (
                  <div className="absolute inset-0 bg-accent/10 rounded-lg flex items-center justify-center pointer-events-none">
                    <div className="bg-white px-4 py-2 rounded-lg shadow-lg border border-accent">
                      <p className="text-sm font-semibold text-accent">Moving...</p>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Add Banner Card - Only show in edit mode */}
            {isEditing && (
              <div
                onClick={handleAddBanner}
                className="bg-gradient-to-br from-accent/5 to-accent/10 rounded-lg border border-dashed border-accent/30 p-4 hover:border-accent hover:from-accent/10 hover:to-accent/20 hover:shadow-md transition-all cursor-pointer min-h-150 flex items-center justify-center group"
              >
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icons.plus size={40} className="text-accent" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-primary font-body">
                      Add Banner
                    </p>
                    <p className="text-sm text-secondary font-body mt-1">
                      Select prompt from collection
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 bg-gradient-to-br from-background to-secondary/5 rounded-lg border border-dashed border-primary/20">
            <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mb-4">
              <Icons.images size={40} className="text-secondary" />
            </div>
            <h3 className="text-lg font-bold text-primary font-body mb-2">
              No Banners Added
            </h3>
            <p className="text-secondary font-body text-sm mb-6 text-center max-w-md">
              Select prompts from your collection to display as banner images
            </p>
            {isEditing && (
              <button
                type="button"
                onClick={handleAddBanner}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-white rounded-lg font-semibold hover:bg-accent/90 hover:shadow-md transition-all"
              >
                <Icons.plus size={20} />
                <span>Add First Banner</span>
              </button>
            )}
          </div>
        )}

        {/* Info Footer - Only show in view mode when banners exist */}
        {!isEditing && banners && banners.length > 0 && (
          <div className="mt-6 p-4 bg-gradient-to-r from-accent/10 to-accent/5 border border-accent/20 rounded-lg">
            <div className="flex items-start gap-3">
              <Icons.info size={20} className="text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-primary font-body mb-1">
                  Banner Display Order
                </p>
                <p className="text-xs text-secondary font-body">
                  Banners are displayed in the order shown above. These are selected from your prompt collection.
                  Click <strong>Edit Settings</strong> to reorder or manage banners.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Prompt Selector Modal */}
      {showPromptSelector && (
        <PromptSelector
          onSelect={handlePromptSelect}
          onClose={() => {
            setShowPromptSelector(false);
            setEditingIndex(null);
          }}
          selectedPromptIds={getSelectedPromptIds()}
        />
      )}

      {cropImageSrc && (
        <ImageCropper
          imageSrc={cropImageSrc}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={5 / 4}
          showAspectRatioButtons={true}
        />
      )}

      <ConfirmModal
        isOpen={deleteIndex !== null}
        onClose={() => setDeleteIndex(null)}
        onConfirm={() => {
          if (deleteIndex !== null) {
            handleRemoveBanner(deleteIndex);
          }
        }}
        title="Remove Banner"
        message="Are you sure you want to remove this banner?"
        confirmText="Remove"
        cancelText="Cancel"
        type="danger"
      />
    </>
  );
}
