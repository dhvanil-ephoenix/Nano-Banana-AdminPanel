'use client';

import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useEditPromptForm } from '@/lib/hooks/useEditPromptForm';
import FormInput from '@/components/prompts/utils/FormInput';
import PromptHighlightTextarea from '@/components/prompts/utils/PromptHighlightTextarea';
import FormSelect from '@/components/prompts/utils/FormSelect';
import ImageRequirementRadio from '@/components/prompts/utils/ImageRequirementRadio';
import TagsInput from '@/components/prompts/utils/TagsInput';
import ErrorMessage from '@/components/prompts/utils/ErrorMessage';
import ImageUpload from '@/components/shared/ImageUpload';
import PromptModelSelector from '@/components/prompts/utils/PromptModelSelector';
import MetadataDatasetBuilder from '@/components/prompts/metadata-builder/MetadataDatasetBuilder';
import MetadataJsonValidator from '@/components/prompts/utils/MetadataJsonValidator';
import MonacoJsonEditor from '@/components/prompts/utils/MonacoJsonEditor';
import React from 'react';

export default function EditPromptPage() {
  const params = useParams();
  const router = useRouter();
  const promptId = params.id as string;
  const [isMetadataValid, setIsMetadataValid] = React.useState(true);

  const {
    loading,
    saving,
    error,
    categories,
    subcategories,
    formData,
    imageUploadRef,
    tagInput,
    setTagInput,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    handleSubmit,
    handleCancel,
    handleCustomFieldChange,
  } = useEditPromptForm(promptId);

  const handleTryPrompt = () => {
    sessionStorage.setItem('tryPromptFormData', JSON.stringify({
      id: promptId,
      source: 'prompt',
      prompt: formData.prompt,
      imageUrl: formData.image,
      title: formData.title,
      categoryId: formData.categoryId,
      subCategoryId: formData.subCategoryId,
      tags: formData.tags,
      imageRequirement: formData.imageRequirement,
      isTrending: formData.isTrending,
      preferredModel: formData.preferredModel,
      customFields: formData.customFields,
      useMetadata: formData.useMetadata,
      metadata: formData.metadata,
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

  return (
    <AdminLayout>
      <div className="w-full">
        <Breadcrumbs
          items={[
            { label: 'Prompts', href: '/prompts' },
            { label: 'Edit Prompt' }
          ]}
        />

        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Prompts</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Edit Prompt
          </h1>
          <p className="text-secondary mt-2 font-body">
            Update prompt information
          </p>
        </div>

        <div className="bg-white rounded-lg border border-primary/10 p-8">
          <form 
            onSubmit={handleSubmit} 
            className="space-y-6"
            onKeyDown={(e) => {
              const target = e.target as HTMLElement;
              // Prevent Enter from submitting the form unless focused on a textarea or button
              if (e.key === 'Enter' && target.tagName !== 'TEXTAREA' && target.tagName !== 'BUTTON') {
                e.preventDefault();
              }
            }}
          >
            <FormInput
              id="title"
              name="title"
              label="Title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter a descriptive title for the prompt..."
            />

            <PromptHighlightTextarea
              id="prompt"
              name="prompt"
              label="Prompt Text"
              value={formData.prompt}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Enter the AI prompt text... (use {{variable}} for dynamic fields)"
            />

            {/* Dynamic Custom Fields */}
            {formData.customFields.length > 0 && (
              <div className="bg-accent/5 p-4 rounded-lg border border-accent/20">
                <h3 className="text-sm font-semibold text-primary mb-3 font-heading flex items-center gap-2">
                  <Icons.appSettings size={16} className="text-accent" />
                  Dynamic Fields Default Values
                </h3>
                <div className="space-y-3">
                  {formData.customFields.map((field) => (
                    <div key={field.name} className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <span className="font-mono text-xs bg-white px-2 py-2.5 rounded-md border border-primary/10 text-primary w-fit min-w-[200px]">
                        {field.name}
                      </span>
                      <input
                        type="text"
                        value={field.defaultValue}
                        onChange={(e) => handleCustomFieldChange(field.name, e.target.value)}
                        placeholder={`Default value for ${field.name}...`}
                        className="flex-1 w-full p-2 text-sm bg-white border border-primary/10 rounded-lg focus:outline-none focus:border-accent text-primary font-body"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormSelect
                id="categoryId"
                name="categoryId"
                label="Category"
                value={formData.categoryId}
                onChange={handleChange}
                options={categories.map((cat) => ({ value: cat.id, label: cat.name }))}
                required
                placeholder="Select a category"
              />

              <FormSelect
                id="subCategoryId"
                name="subCategoryId"
                label="Subcategory"
                value={formData.subCategoryId}
                onChange={handleChange}
                options={subcategories.map((sub) => ({ value: sub.id, label: sub.name }))}
                required
                disabled={!formData.categoryId || subcategories.length === 0}
                placeholder="Select a subcategory"
              />
            </div>

            <ImageUpload
              ref={imageUploadRef}
              value={formData.image}
              onChange={(url) => handleChange({ target: { name: 'image', value: url } } as any)}
              folder="prompts"
              label="Prompt Image"
              required={true}
              enableCrop={true}
              aspectRatio={4 / 3}
            />

            <ImageRequirementRadio
              value={formData.imageRequirement}
              onChange={handleChange}
            />

            <PromptModelSelector
              value={formData.preferredModel}
              onChange={(model) => handleChange({ target: { name: 'preferredModel', value: model } } as any)}
            />

            <TagsInput
              tags={formData.tags}
              tagInput={tagInput}
              onTagInputChange={setTagInput}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
              onKeyDown={handleTagInputKeyDown}
            />

            {/* Trending & Lock Toggles */}
            <div className="flex flex-wrap items-center gap-8">
              {/* Trending Checkbox */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isTrending"
                  name="isTrending"
                  checked={formData.isTrending}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-primary/10 text-accent focus:ring-accent focus:ring-2"
                />
                <label
                  htmlFor="isTrending"
                  className="text-sm font-medium text-primary font-body cursor-pointer"
                >
                  Mark as Trending
                </label>
              </div>

              {/* Shuffle Lock Checkbox */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="shuffleLock"
                  name="shuffleLock"
                  checked={formData.shuffleLock}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-primary/10 text-accent focus:ring-accent focus:ring-2"
                />
                <label
                  htmlFor="shuffleLock"
                  className="text-sm font-medium text-primary font-body cursor-pointer"
                >
                  Enable Shuffle Lock
                </label>
              </div>
            </div>

            {/* Metadata Checkbox */}
            <div className="flex items-center gap-3 pt-4 border-t border-primary/10">
              <input
                type="checkbox"
                id="useMetadata"
                name="useMetadata"
                checked={formData.useMetadata}
                onChange={handleChange}
                className="w-5 h-5 rounded border-primary/10 text-accent focus:ring-accent focus:ring-2 cursor-pointer"
              />
              <label
                htmlFor="useMetadata"
                className="text-sm font-medium text-primary font-body cursor-pointer flex flex-col"
              >
                <span>Enable Metadata Configuration</span>
                <span className="text-xs text-secondary font-normal mt-0.5">Allow configuring dynamic datasets for this prompt.</span>
              </label>
            </div>

            {/* Metadata (JSON) Field */}
            {formData.useMetadata && (
              <div className="pt-4 border-t border-primary/10">
                <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
                  {/* Left Side: 60% Builder */}
                  <div className="xl:col-span-3 w-full">
                    <MetadataDatasetBuilder
                      customFields={formData.customFields}
                      initialMetadata={formData.metadata}
                      onGenerate={(json) => handleChange({ target: { name: 'metadata', value: json } } as any)}
                    />
                  </div>
                  
                  {/* Right Side: 40% JSON Editor & Validator */}
                  <div className="xl:col-span-2 w-full xl:sticky xl:top-24">
                    <MonacoJsonEditor
                      label="Or Paste Raw Metadata (JSON)"
                      value={formData.metadata}
                      onChange={(value) => handleChange({ target: { name: 'metadata', value } } as any)}
                    />
                    {/* Validation */}
                    <MetadataJsonValidator
                      metadata={formData.metadata}
                      customFields={formData.customFields}
                      onValidationChange={setIsMetadataValid}
                    />
                    <p className="text-xs text-secondary mt-2">
                      Store valid JSON configuration data to be used dynamically by the backend.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <ErrorMessage message={error} />

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-primary/10">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="px-6 py-3 text-sm font-medium text-primary bg-background hover:bg-primary/5 rounded-lg transition-all border border-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTryPrompt}
                disabled={saving || !formData.prompt}
                className="flex items-center gap-2 px-6 py-3 bg-secondary text-white rounded-lg font-semibold hover:bg-secondary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Icons.wand size={20} />
                <span>Try Prompt</span>
              </button>
              <button
                type="submit"
                disabled={saving || !isMetadataValid}
                className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Icons.save size={20} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
