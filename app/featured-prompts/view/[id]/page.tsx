'use client';

import { useFeaturedPromptDetails } from '@/lib/hooks/useFeaturedPromptDetails';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { getImageUrl } from '@/lib/utils/image.utils';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import FeaturedPromptHeader from '@/components/featured-prompts/view/FeaturedPromptHeader';
import FeaturedPromptInfoGrid from '@/components/featured-prompts/view/FeaturedPromptInfoGrid';
import FeaturedPromptTextSection from '@/components/featured-prompts/view/FeaturedPromptTextSection';
import FeaturedPromptTagsSection from '@/components/featured-prompts/view/FeaturedPromptTagsSection';
import FeaturedPromptModelSection from '@/components/featured-prompts/view/FeaturedPromptModelSection';
import MonacoJsonEditor from '@/components/prompts/utils/MonacoJsonEditor';
import { ImageComparison } from '@/components/ui/image-comparison-slider';
import { useState } from 'react';
import { ArrowLeftRight, ArrowUpDown } from 'lucide-react';
import FeaturedPromptImageSection from '@/components/featured-prompts/view/FeaturedPromptImageSection';

export default function ViewFeaturedPromptPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const fromTrash = searchParams.get('from') === 'trash';
  const [orientation, setOrientation] = useState<'horizontal' | 'vertical'>('horizontal');

  const {
    loading,
    error,
    prompt,
    category,
    creatorName,
    creatorPhoto,
    updaterName,
    updaterPhoto,
    handleLikedBy,
    handleSavedBy,
  } = useFeaturedPromptDetails(id, router);

  const handleBack = () => {
    router.back();
  };

  const handleEdit = () => {
    router.push(`/featured-prompts/edit/${id}`);
  };

  const handleTryPrompt = () => {
    if (!prompt) return;
    sessionStorage.setItem('tryPromptFormData', JSON.stringify({
      id,
      source: 'featured-prompt',
      prompt: prompt.prompt,
      imageUrl: getImageUrl(prompt.image),
      title: prompt.title,
      tags: prompt.tags,
      imageRequirement: prompt.imageRequirement,
      preferredModel: prompt.preferredModel,
      customFields: prompt.customFields,
      metadata: prompt.metadata ? JSON.stringify(prompt.metadata) : '',
    }));
    router.push('/prompts/try-prompt');
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !prompt) {
    return (
      <AdminLayout>
        <div className="w-full">
          <Breadcrumbs
            items={[
              { label: 'Featured Prompts', href: '/featured-prompts' },
              { label: 'View Featured Prompt' }
            ]}
          />
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
            <div className="flex items-center gap-2">
              <Icons.alert size={20} className="text-secondary" />
              <p className="text-secondary font-body">{error || 'Featured prompt not found'}</p>
            </div>
          </div>
          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
          >
            <Icons.arrowLeft size={20} />
            <span>Back to Featured Prompts</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="w-full">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Featured Prompts', href: '/featured-prompts' },
            { label: 'View Featured Prompt' }
          ]}
        />

        {/* Page Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
            >
              <Icons.arrowLeft size={20} />
              <span className="font-body text-sm">Back to Featured Prompts</span>
            </button>
            <div className="flex items-center gap-3">
              <h1 className="text-4xl font-bold text-primary font-heading">
                Featured Prompt Details
              </h1>
              {(fromTrash || prompt.isDeleted) && (
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-secondary/20 text-secondary border border-secondary/30">
                  <Icons.trash size={16} className="mr-1.5" />
                  Deleted
                </span>
              )}
            </div>
            <p className="text-secondary mt-2 font-body">
              View featured prompt information and generated image
            </p>
          </div>
          {!fromTrash && !prompt.isDeleted && (
            <div className="flex items-center gap-3">
              <button
                onClick={handleLikedBy}
                className="flex items-center gap-2 px-6 py-3 bg-accent/10 text-accent rounded-lg font-semibold hover:bg-accent/20 transition-all border border-accent/20"
              >
                <Icons.heart size={20} />
                <span>Liked By</span>
              </button>
              <button
                onClick={handleSavedBy}
                className="flex items-center gap-2 px-6 py-3 bg-secondary/10 text-secondary rounded-lg font-semibold hover:bg-secondary/20 transition-all border border-secondary/20"
              >
                <Icons.bookmark size={20} />
                <span>Saved By</span>
              </button>
              {!prompt.isCategory && (
                <button
                  onClick={handleTryPrompt}
                  className="flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-lg font-semibold hover:bg-secondary/90 transition-all"
                >
                  <Icons.wand size={20} />
                  <span>Try Prompt</span>
                </button>
              )}
              <button
                onClick={handleEdit}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
              >
                <Icons.edit size={20} />
                <span>Edit Featured Prompt</span>
              </button>
            </div>
          )}
        </div>

        {/* Prompt Details Card */}
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          {/* Header Section */}
          {prompt.isCategory ? (
            <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
              <div className="flex items-center gap-6">
                <div className="relative flex-shrink-0">
                  <div className="w-32 h-32 rounded-lg bg-white border-4 border-white shadow-lg flex items-center justify-center overflow-hidden relative">
                    {category?.iconImage ? (
                      <img
                        src={category.iconImage}
                        alt={category.name || "Category icon"}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          if (e.currentTarget.parentElement) {
                            const fallback = e.currentTarget.parentElement.querySelector('.fallback-icon');
                            if (fallback) fallback.classList.remove('hidden');
                          }
                        }}
                      />
                    ) : null}
                    <Icons.folder size={48} className={`text-secondary/50 fallback-icon ${category?.iconImage ? 'hidden' : ''}`} />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-3xl font-bold text-primary font-heading mb-2">
                    {category?.name || 'Unknown Category'}
                  </h2>
                  <p className="text-base text-primary font-body mb-4 leading-relaxed">
                    Category Link
                  </p>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-secondary/20 text-primary">
                    <Icons.folder size={16} className="mr-2" />
                    Linked Category
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <FeaturedPromptHeader prompt={prompt} />
          )}

          {/* Detailed Information Section */}
          {prompt.isCategory ? (
            <div className="p-8">
              <FeaturedPromptInfoGrid
                prompt={prompt}
                creatorName={creatorName}
                creatorPhoto={creatorPhoto}
                updaterName={updaterName}
                updaterPhoto={updaterPhoto}
              />
            </div>
          ) : (
            <div className="p-8">
              <h3 className="text-xl font-bold text-primary font-heading mb-6">
                Prompt Information
              </h3>

              {prompt.enableComparison && prompt.image2 && getImageUrl(prompt.image) && getImageUrl(prompt.image2) && (
                <div className="mb-8 bg-background rounded-lg p-6 border border-primary/10">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-bold text-primary font-heading flex items-center gap-2">
                      <Icons.images size={20} className="text-secondary" />
                      Image Comparison
                    </h4>
                    <div className="flex bg-accent/10 rounded-lg p-1 border border-accent/20">
                      <button
                        onClick={() => setOrientation('horizontal')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${orientation === 'horizontal' ? 'bg-white text-accent shadow-sm' : 'text-secondary hover:text-primary'}`}
                      >
                        <ArrowLeftRight size={16} />
                        Horizontal
                      </button>
                      <button
                        onClick={() => setOrientation('vertical')}
                        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${orientation === 'vertical' ? 'bg-white text-accent shadow-sm' : 'text-secondary hover:text-primary'}`}
                      >
                        <ArrowUpDown size={16} />
                        Vertical
                      </button>
                    </div>
                  </div>
                  <div className="w-[375px]">
                    <ImageComparison 
                      beforeImage={getImageUrl(prompt.image)!}
                      afterImage={getImageUrl(prompt.image2)!}
                      altBefore="Before"
                      altAfter="After"
                      orientation={orientation}
                    />
                  </div>
                </div>
              )}

              <FeaturedPromptInfoGrid
                prompt={prompt}
                creatorName={creatorName}
                creatorPhoto={creatorPhoto}
                updaterName={updaterName}
                updaterPhoto={updaterPhoto}
              />

              <FeaturedPromptTextSection prompt={prompt} />
              {prompt.metadata && (
                <div className="mb-8 bg-background rounded-lg p-6 border border-primary/10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                      <Icons.code size={20} className="text-accent" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-primary font-heading">
                        Metadata Configuration
                      </h2>
                      <p className="text-sm text-secondary font-body">
                        Read-only preview of the JSON configuration
                      </p>
                    </div>
                  </div>
                  <MonacoJsonEditor
                    value={JSON.stringify(prompt.metadata, null, 2)}
                    readOnly={true}
                  />
                </div>
              )}
              <FeaturedPromptModelSection prompt={prompt} />
              <FeaturedPromptTagsSection prompt={prompt} />
              <FeaturedPromptImageSection prompt={prompt} />
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
}
