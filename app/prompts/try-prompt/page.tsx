'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { tryPromptWithAllModels, TryPromptResult } from '@/lib/services/image-generation.service';
import { ALL_MODELS } from '@/lib/constants/models';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToast } from '@/components/shared/Toast';
import TryPromptHeader from '@/components/prompts/try-prompt/TryPromptHeader';
import ModelSelectionSection from '@/components/prompts/try-prompt/ModelSelectionSection';
import TestResultsSection from '@/components/prompts/try-prompt/TestResultsSection';
import { downloadImagesAsZip } from '@/lib/utils/downloadImages';
import TestImageSlot, { TestImageSource } from '@/components/prompts/try-prompt/TestImageSlot';
import { ImageMap } from '@/lib/types/common.types';
import { PromptParameter } from '@/lib/types/featured-prompt.types';
import { createTryPromptGenerationsBatch } from '@/lib/services/try-prompt-generation.service';

interface SavedFormData {
  id?: string;
  source?: 'prompt' | 'featured-prompt';
  prompt: string;
  imageUrl?: ImageMap | string;
  title?: string;
  categoryId?: string;
  subCategoryId?: string;
  tags?: string[];
  imageRequirement?: number;
  isTrending?: boolean;
  preferredModel?: any;
  customFields?: { name: string; defaultValue: string }[];
  metadata?: string;
}

export default function TryPromptPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [formData, setFormData] = useState<SavedFormData | null>(null);
  const [selectedArrayValues, setSelectedArrayValues] = useState<Record<string, string>>({});
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [results, setResults] = useState<TryPromptResult[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 0 });
  const [testImageUrls, setTestImageUrls] = useState<string[]>([]);
  const [testImageSources, setTestImageSources] = useState<TestImageSource[]>([]);

  // Variables state — supports both v1 and v2 metadata schemas
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, string>>({});
  // V1 only: flat preset rows
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(-1);
  const [metadataPresets, setMetadataPresets] = useState<Record<string, string>[]>([]);
  // V2 only: structured parameter schema
  const [v2Parameters, setV2Parameters] = useState<PromptParameter[]>([]);
  const [isV2Metadata, setIsV2Metadata] = useState(false);

  useEffect(() => {
    // Load saved form data from session storage
    const savedData = sessionStorage.getItem('tryPromptFormData');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setFormData(data);

        // Initialize custom fields and presets
        if (data.customFields && Array.isArray(data.customFields)) {
          const initialVals: Record<string, string> = {};
          data.customFields.forEach((field: any) => {
            initialVals[field.name] = field.defaultValue || '';
          });
          setCustomFieldValues(initialVals);
        }

        if (data.metadata) {
          try {
            const parsed = JSON.parse(data.metadata);

            if (parsed && Array.isArray(parsed.data)) {
              const isV2 = parsed.data.length === 0 || !!parsed.data[0]?.type;

              if (isV2) {
                // ─── V2: Dynamic Parameter Schema ───────────────────────────
                setIsV2Metadata(true);
                setV2Parameters(parsed.data);

                // Initialize custom field values: for each parameter, set defaults
                const initialVals: Record<string, string> = {};
                parsed.data.forEach((param: PromptParameter) => {
                  if (param.targets) {
                    param.targets.forEach(t => { initialVals[t] = ''; });
                  }
                });
                setCustomFieldValues(prev => ({ ...prev, ...initialVals }));
              } else {
                // ─── V1: Legacy Flat Preset Schema ───────────────────────────
                setIsV2Metadata(false);
                const formattedPresets = parsed.data.map((item: any) => {
                  const row: Record<string, string> = {};
                  Object.entries(item).forEach(([k, v]) => {
                    row[k] = Array.isArray(v) ? v.join(', ') : String(v || '');
                  });
                  return row;
                });
                setMetadataPresets(formattedPresets);
              }
            }
          } catch (e) {
            console.warn('Invalid metadata JSON in try prompt', e);
          }
        }
      } catch (error) {
        console.error('Error parsing saved data:', error);
        // Use setTimeout to avoid setState during render
        setTimeout(() => {
          showToast('Failed to load form data', 'error');
          router.back();
        }, 0);
      }
    } else {
      // Use setTimeout to avoid setState during render
      setTimeout(() => {
        showToast('No form data found', 'error');
        router.back();
      }, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run once on mount

  const startTesting = async () => {
    if (!formData || !formData.prompt) {
      showToast('Prompt text is required', 'error');
      return;
    }

    if (selectedModels.length === 0) {
      showToast('Please select at least one model to test', 'error');
      return;
    }

    if (!user?.id) {
      showToast('User not authenticated', 'error');
      return;
    }

    // Check image requirement
    // -1 = No Image, 0 = Optional (1 image), 1+ = Required (multiple images)
    const imageRequirement = formData.imageRequirement ?? -1;

    // If required (1+), check if all required images are selected
    if (imageRequirement >= 1) {
      for (let i = 0; i < imageRequirement; i++) {
        const imageUrl = testImageUrls[i];
        if (!imageUrl || !imageUrl.trim()) {
          showToast(`Please select all ${imageRequirement} required image${imageRequirement > 1 ? 's' : ''} before testing.`, 'error');
          return;
        }
      }
    }

    try {
      setIsTesting(true);

      // Inject custom field values into prompt string
      let finalPromptText = formData.prompt;
      if (Object.keys(customFieldValues).length > 0) {
        Object.entries(customFieldValues).forEach(([key, value]) => {
          // \s* handles both {{key}} and {{ key }} (with or without spaces)
          const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
          const finalVal = Array.isArray(value) ? (selectedArrayValues[key] || value[0]) : value;
          finalPromptText = finalPromptText.replace(regex, finalVal);
        });
      }

      // S3 Upload logic removed - AlbumPicker provides final URLs
      const finalImageUrls = testImageUrls.filter(
        url => url && url.trim()
      );

      // Only Album-sourced images are ever persisted to history; device uploads are temporary
      const albumInputImages = testImageUrls.filter(
        (url, i) => url && url.trim() && testImageSources[i] === 'album'
      );
      const hasTemporaryInput = testImageUrls.some(
        (url, i) => url && url.trim() && testImageSources[i] === 'device'
      );

      // Filter models based on selection
      const modelsToTest = ALL_MODELS.filter((model) =>
        selectedModels.includes(`${model.provider}-${model.model}`)
      );

      // Initialize results with loading state
      const initialResults: TryPromptResult[] = modelsToTest.map((model) => ({
        provider: model.provider,
        model: model.model,
        status: 'loading',
      }));
      setResults(initialResults);

      // Try with selected models (backend handles all authentication and app settings)
      const finalResults = await tryPromptWithAllModels(
        finalPromptText,
        finalImageUrls,  // Pass array of image URLs
        modelsToTest,
        (result) => {
          // Update results as they come in
          setResults((prev) => {
            const index = prev.findIndex(
              (r) => r.provider === result.provider && r.model === result.model
            );
            if (index >= 0) {
              const newResults = [...prev];
              newResults[index] = result;
              return newResults;
            }
            return [...prev, result];
          });
        }
      );

      // Persist a history record per model tested — fire and forget so it never
      // blocks or affects the testing UI/toast below
      const batchId = crypto.randomUUID();
      createTryPromptGenerationsBatch(
        finalResults.map((result) => ({
          batchId,
          testedBy: user.id,
          testedByName: user.name,
          testedByEmail: user.email,
          sourceType: formData.source || 'prompt',
          promptId: formData.id,
          promptTitle: formData.title,
          promptText: finalPromptText,
          inputImages: albumInputImages.length > 0 ? albumInputImages : undefined,
          hasTemporaryInput,
          provider: result.provider,
          model: result.model,
          status: result.status === 'success' ? 'success' : 'error',
          outputImageUrl: result.imageUrl,
          processingTime: result.processingTime,
          errorMessage: result.error,
        }))
      ).catch((err) => console.error('Error saving try prompt history:', err));

      // Count final results from the returned array
      const finalSuccessCount = finalResults.filter((r) => r.status === 'success').length;
      const finalErrorCount = finalResults.filter((r) => r.status === 'error').length;

      if (finalErrorCount === 0 && finalSuccessCount > 0) {
        showToast('All tests completed successfully!', 'success');
      } else if (finalSuccessCount > 0) {
        showToast(`Testing completed! ${finalSuccessCount} succeeded, ${finalErrorCount} failed`, 'info');
      } else {
        showToast('Testing completed, but all tests failed. Please check the errors.', 'error');
      }

    } catch (err: any) {
      console.error('Error testing prompt:', err);
      showToast(err.message || 'Failed to test prompt', 'error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleBack = () => {
    // Use back to return to the previous page (list, view, or edit)
    router.back();
  };

  const handleSavePrompt = () => {
    // Also use back to return for saving/canceling
    router.back();
  };

  const handleToggleModel = (modelKey: string) => {
    setSelectedModels((prev) => {
      if (prev.includes(modelKey)) {
        return prev.filter((key) => key !== modelKey);
      }
      return [...prev, modelKey];
    });
  };

  const handleSelectAll = () => {
    const allModelKeys = ALL_MODELS.map((m) => `${m.provider}-${m.model}`);
    setSelectedModels(allModelKeys);
  };

  const handleDeselectAll = () => {
    setSelectedModels([]);
  };

  const handleImageChange = (index: number, url: string, source: TestImageSource) => {
    setTestImageUrls((prev) => {
      const newUrls = [...prev];
      newUrls[index] = url;
      return newUrls;
    });
    setTestImageSources((prev) => {
      const newSources = [...prev];
      newSources[index] = source;
      return newSources;
    });
  };

  // Check if all required images are provided (selected, not necessarily uploaded)
  const areRequiredImagesProvided = () => {
    const imageRequirement = formData?.imageRequirement ?? -1;

    // If no image required (-1), return true
    if (imageRequirement === -1) {
      return true;
    }

    // If optional (0), return true (images not mandatory)
    if (imageRequirement === 0) {
      return true;
    }

    // If required (1 or more), check if ALL images are selected
    if (imageRequirement >= 1) {
      // Check if all required images are selected (can be __FILE_SELECTED__ or S3 URL)
      for (let i = 0; i < imageRequirement; i++) {
        const imageUrl = testImageUrls[i];
        if (!imageUrl || imageUrl.trim() === '') {
          return false; // Missing image at index i
        }
      }
      return true; // All images selected
    }

    return true;
  };

  const handleDownloadAll = async () => {
    const successfulResults = results.filter((r) => r.status === 'success');

    if (successfulResults.length === 0) {
      showToast('No images to download', 'error');
      return;
    }

    try {
      setIsDownloading(true);
      setDownloadProgress({ current: 0, total: successfulResults.length });

      await downloadImagesAsZip(
        results,
        formData?.title || formData?.prompt,
        (current, total) => {
          setDownloadProgress({ current, total });
        }
      );

      showToast(`Successfully downloaded ${successfulResults.length} images!`, 'success');
    } catch (error: any) {
      console.error('Error downloading images:', error);
      showToast(error.message || 'Failed to download images', 'error');
    } finally {
      setIsDownloading(false);
      setDownloadProgress({ current: 0, total: 0 });
    }
  };

  const handleCustomFieldChange = (key: string, value: string) => {
    setCustomFieldValues(prev => ({ ...prev, [key]: value }));
    setSelectedPresetIndex(-1); // Switch to manual if user types
  };

  const handlePresetChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const idx = parseInt(e.target.value);
    setSelectedPresetIndex(idx);
    
    if (idx >= 0 && metadataPresets[idx]) {
      const preset = metadataPresets[idx];
      setCustomFieldValues(prev => {
        const next = { ...prev };
        formData?.customFields?.forEach(field => {
          if (preset[field.name] !== undefined) {
            next[field.name] = preset[field.name];
          }
        });
        return next;
      });
    } else if (idx === -1) {
      // Revert to defaults
      const initialVals: Record<string, string> = {};
      formData?.customFields?.forEach((field: any) => {
        initialVals[field.name] = field.defaultValue || '';
      });
      setCustomFieldValues(initialVals);
    }
  };

  if (!formData) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent">
          </div>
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
            { label: 'Prompts', href: '/prompts' },
            { label: 'Try Prompt' },
          ]}
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors cursor-pointer"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back</span>
          </button>
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold text-primary font-heading">
              Try Prompt
            </h1>
          </div>
          <p className="text-secondary mt-2 font-body">
            Test your prompt with multiple AI models and compare results
          </p>
        </div>
        {/* Prompt Details Card */}
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          {/* Prompt Header Section */}
          <TryPromptHeader
            promptText={formData.prompt}
            title={formData.title}
            imageUrl={formData.imageUrl}
          />

          <div className="p-8">
            {/* Prompt Variables Section */}
            {((formData.customFields && formData.customFields.length > 0) || (isV2Metadata && v2Parameters.length > 0)) && (
              <div className="bg-accent/5 rounded-lg p-6 border border-accent/20 mb-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                    <Icons.code size={20} className="text-accent" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-primary font-heading">Prompt Variables</h2>
                    <p className="text-sm text-secondary font-body">
                      Fill in the variables before sending the prompt to the AI.
                    </p>
                  </div>
                </div>

                {/* ── V2: Dynamic Parameter Schema UI ─────────────────────── */}
                {isV2Metadata && v2Parameters.length > 0 ? (
                  <div className="space-y-5">
                    {v2Parameters.map((param, index) => (
                      <div key={index}>
                        <label className="block text-sm font-semibold text-primary mb-2 font-body">
                          {param.label}
                          {param.type === 'collection' && (
                            <span className="ml-2 text-xs font-normal text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                              Auto (Collection Preview)
                            </span>
                          )}
                        </label>

                        {/* COLLECTION: render as dropdown for admin preview */}
                        {(param.type === 'collection' || param.type === 'dropdown') && param.options && param.options.length > 0 && (
                          <select
                            className="w-full p-3 bg-white border border-primary/10 rounded-lg focus:outline-none focus:border-accent text-primary font-body"
                            defaultValue=""
                            onChange={(e) => {
                              const selectedIdx = e.target.value;
                              if (selectedIdx === "") return;
                              
                              const opt = param.options?.[parseInt(selectedIdx)];
                              if (opt?.injectFields) {
                                setCustomFieldValues(prev => ({ ...prev, ...opt.injectFields }));
                              }
                              setSelectedPresetIndex(-1);
                            }}
                          >
                            <option value="">-- {param.type === 'collection' ? 'Select (simulating profile match)' : 'Select an option'} --</option>
                            {param.options.map((opt, i) => {
                              // Safely determine what to display
                              let displayLabel = opt.label;
                              if (!displayLabel) {
                                if (param.type === 'collection') {
                                  displayLabel = Array.isArray(opt.matchValue) ? opt.matchValue.join(', ') : String(opt.matchValue);
                                } else {
                                  displayLabel = opt.value;
                                }
                              }

                              return (
                                <option key={i} value={String(i)}>
                                  {displayLabel}
                                </option>
                              );
                            })}
                          </select>
                        )}

                        {/* MANUAL: render appropriate inputs */}
                        {param.type === 'manual' && (param.targets || []).length > 0 && (
                          <div className="space-y-3">
                            {(param.targets || []).map(t => (
                              <div key={t}>
                                <input
                                  type="text"
                                  value={customFieldValues[t] || ''}
                                  onChange={(e) => handleCustomFieldChange(t, e.target.value)}
                                  placeholder={param.placeholders?.[t] || `Enter ${t}...`}
                                  className="w-full p-3 bg-white border border-primary/10 rounded-lg focus:outline-none focus:border-accent text-primary font-body"
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Show current injected values */}
                        {(param.type === 'collection' || param.type === 'dropdown') && (param.targets || []).length > 0 && (
                          <div className="mt-4 flex flex-col gap-3">
                            {(param.targets || []).map(t => {
                              const val = customFieldValues[t];
                              const isArray = Array.isArray(val);
                              
                              if (isArray && val.length > 0) {
                                return (
                                  <div key={t} className="flex flex-col gap-1 w-full max-w-sm">
                                    <label className="text-[11px] font-mono text-secondary">{`{{${t}}}`}</label>
                                    <select
                                      className="w-full p-2.5 bg-white border border-primary/10 rounded-lg text-sm text-primary font-body focus:outline-none focus:border-accent"
                                      value={selectedArrayValues[t] || val[0]}
                                      onChange={(e) => setSelectedArrayValues(prev => ({ ...prev, [t]: e.target.value }))}
                                    >
                                      {val.map((item: string, idx: number) => (
                                        <option key={idx} value={item}>{item}</option>
                                      ))}
                                    </select>
                                  </div>
                                );
                              }

                              const displayVal = isArray ? val.join(', ') : val;
                              return (
                                <div key={t} className="inline-flex self-start items-center gap-1 text-xs font-mono bg-white border border-primary/10 px-2 py-1.5 rounded-md text-primary max-w-full overflow-hidden">
                                  <span className="text-secondary shrink-0">{`{{${t}}}`}:</span>
                                  <span className="font-semibold truncate" title={String(displayVal || '')}>
                                    {displayVal || <span className="text-secondary/50 italic">not set</span>}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  /* ── V1: Legacy Flat Preset Schema UI ──────────────────── */
                  <>
                    {metadataPresets.length > 0 && (
                      <div className="mb-6 pb-6 border-b border-primary/10">
                        <label className="block text-sm font-semibold text-primary mb-2 font-body">
                          Select Configuration Preset
                        </label>
                        <select
                          value={selectedPresetIndex}
                          onChange={handlePresetChange}
                          className="w-full p-3 bg-white border border-primary/10 rounded-lg focus:outline-none focus:border-accent text-primary font-body"
                        >
                          <option value={-1}>-- Manual Input (Defaults) --</option>
                          {metadataPresets.map((preset, idx) => {
                            const labelKeys = formData?.customFields?.map(f => f.name) || Object.keys(preset);
                            const labelStr = labelKeys.map(k => {
                              let val = preset[k] !== undefined ? String(preset[k]) : 'N/A';
                              if (val.length > 20) val = val.substring(0, 20) + '...';
                              return `${k}: ${val}`;
                            }).join(' | ');
                            return (
                              <option key={idx} value={idx} title={labelKeys.map(k => `${k}: ${preset[k] ?? 'N/A'}`).join(', ')}>
                                Preset {idx + 1} ({labelStr})
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {formData.customFields?.map((field) => (
                        <div key={field.name}>
                          <label className="block text-xs font-semibold text-primary mb-2 font-mono">
                            {`{{${field.name}}}`}
                          </label>
                          <input
                            type="text"
                            value={customFieldValues[field.name] || ''}
                            onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                            placeholder={`Enter value for ${field.name}`}
                            className="w-full p-3 bg-white border border-primary/10 rounded-lg focus:outline-none focus:border-accent text-primary font-body"
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            <h3 className="text-xl font-bold text-primary font-heading mb-6">
              Model Selection & Results
            </h3>

            {/* Image Upload Section - Show for Optional (0) or Required (1+) */}
            {formData.imageRequirement !== undefined && formData.imageRequirement >= 0 && (
              <div className="bg-background rounded-lg p-6 border border-primary/10 mb-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                    <Icons.images size={20} className="text-accent" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-primary font-heading">
                      Test Image{formData.imageRequirement > 1 ? 's' : ''}
                      {formData.imageRequirement >= 1 && <span className="text-secondary-500"> *</span>}
                      {formData.imageRequirement === 0 && <span className="text-secondary/50"> (Optional)</span>}
                    </h2>
                    <p className="text-sm text-secondary font-body">
                      {formData.imageRequirement >= 1
                        ? `This prompt requires ${formData.imageRequirement} input image${formData.imageRequirement > 1 ? 's' : ''}. Please upload all images to test.`
                        : `This prompt accepts an optional input image. You can upload an image to test with it, or test without an image.`}
                    </p>
                  </div>
                </div>

                {/* Grid layout - dynamically render based on image requirement count */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {Array.from({ length: Math.max(1, formData.imageRequirement || 0) }).map((_, index) => (
                    <div key={index} className="flex flex-col gap-3">
                      <TestImageSlot
                        value={testImageUrls[index] || ''}
                        source={testImageSources[index] || 'album'}
                        onChange={(url, source) => handleImageChange(index, url, source)}
                        label={`Test Image ${index + 1}`}
                        required={(formData.imageRequirement ?? -1) >= 1}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Model Selection */}
            <ModelSelectionSection
              selectedModels={selectedModels}
              isTesting={isTesting}
              onToggleModel={handleToggleModel}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
              onStartTesting={startTesting}
              disabledReason={
                !areRequiredImagesProvided()
                  ? `Please upload all ${formData.imageRequirement} required images before testing`
                  : undefined
              }
            />

            {/* Test Results */}
            <TestResultsSection
              results={results}
              promptTitle={formData?.title || formData?.prompt}
              onDownloadAll={handleDownloadAll}
              onBackToForm={handleBack}
              isDownloading={isDownloading}
              downloadProgress={downloadProgress}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
