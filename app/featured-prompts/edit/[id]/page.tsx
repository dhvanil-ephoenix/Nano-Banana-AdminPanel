'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useEditFeaturedPromptForm } from '@/lib/hooks/useEditFeaturedPromptForm';
import FormInput from '@/components/prompts/utils/FormInput';
import FormTextarea from '@/components/prompts/utils/FormTextarea';
import PromptHighlightTextarea from '@/components/prompts/utils/PromptHighlightTextarea';
import ImageRequirementRadio from '@/components/prompts/utils/ImageRequirementRadio';
import TagsInput from '@/components/prompts/utils/TagsInput';
import ErrorMessage from '@/components/prompts/utils/ErrorMessage';
import ImageUpload from '@/components/shared/ImageUpload';
import PromptModelSelector from '@/components/prompts/utils/PromptModelSelector';
import MetadataDatasetBuilder from '@/components/prompts/metadata-builder/MetadataDatasetBuilder';
import MetadataJsonValidator from '@/components/prompts/utils/MetadataJsonValidator';
import MonacoJsonEditor from '@/components/prompts/utils/MonacoJsonEditor';
import { useRouter, useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { getAllCategories } from '@/lib/services/category.service';
import { Category } from '@/lib/types/category.types';

export default function EditFeaturedPromptPage() {
  const router = useRouter();
  const [isMetadataValid, setIsMetadataValid] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  const {
    loading,
    saving,
    error,
    formData,
    imageUploadRef,
    image2UploadRef,
    tagInput,
    setTagInput,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    handleSubmit,
    handleCancel,
    handleTryPrompt,
    handleCustomFieldChange,
  } = useEditFeaturedPromptForm(id);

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
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Featured Prompts', href: '/featured-prompts' },
            { label: 'Edit Featured Prompt' }
          ]}
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Featured Prompts</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Edit Featured Prompt
          </h1>
          <p className="text-secondary mt-2 font-body">
            Update the featured prompt details
          </p>
        </div>

        {/* Form Card */}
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
            {/* Is Category Toggle */}
            <div className="flex items-center gap-3 pb-4 border-b border-primary/10">
              <input
                type="checkbox"
                id="isCategory"
                name="isCategory"
                checked={formData.isCategory}
                onChange={handleChange}
                className="w-5 h-5 rounded border-primary/10 text-accent focus:ring-accent focus:ring-2 cursor-pointer"
              />
              <label
                htmlFor="isCategory"
                className="text-sm font-medium text-primary font-body cursor-pointer flex flex-col"
              >
                <span>Is this a Category Featured Prompt?</span>
                <span className="text-xs text-secondary font-normal mt-0.5">Link directly to a category instead of defining prompt variables.</span>
              </label>
            </div>

            {/* Category Selector (If isCategory true) */}
            {formData.isCategory && (
              <div className="flex flex-col space-y-1">
                <label htmlFor="categoryId" className="text-sm font-medium text-primary font-body">
                  Select Category
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  required={formData.isCategory}
                  className="w-full p-3 bg-background border border-primary/10 rounded-lg focus:outline-none focus:border-accent text-primary font-body transition-colors"
                >
                  <option value="">Select a category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Order Field (Always shown) */}
            <FormInput
              id="order"
              name="order"
              label="Display Order"
              type="number"
              value={formData.order.toString()}
              onChange={handleChange}
              required
              placeholder="0"
            />

            {/* Title Field (Always shown, allows overriding category name) */}
            <FormInput
              id="title"
              name="title"
              label={formData.isCategory ? "Override Category Title (Optional)" : "Title"}
              value={formData.title}
              onChange={handleChange}
              required={!formData.isCategory}
              placeholder={formData.isCategory ? "Leave empty to use the real category name..." : "Enter a descriptive title for the featured prompt..."}
            />

            {!formData.isCategory && (
              <>

                {/* Prompt Text Field */}
                <PromptHighlightTextarea
                  id="prompt"
                  name="prompt"
                  label="Prompt Text"
                  value={formData.prompt}
                  onChange={handleChange}
                  required={!formData.isCategory}
                  rows={4}
                  placeholder="Enter the AI prompt text... (use {{variable}} for dynamic fields)"
                />

            {/* Dynamic Custom Fields */}
            {formData.customFields && formData.customFields.length > 0 && (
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

            {/* Image Upload Field */}
            <ImageUpload
              ref={imageUploadRef}
              value={formData.image}
              onChange={(url) => handleChange({ target: { name: 'image', value: url } } as any)}
              folder="featured-prompts"
              label={formData.enableComparison ? "Cover Image (Before)" : "Cover Image"}
              required={true}
              enableCrop={true}
              aspectRatio={4 / 3}
            />

            {/* Comparison Mode Toggle */}
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="enableComparison"
                name="enableComparison"
                checked={formData.enableComparison}
                onChange={handleChange}
                className="w-5 h-5 rounded border-primary/10 text-accent focus:ring-accent focus:ring-2 cursor-pointer"
              />
              <label
                htmlFor="enableComparison"
                className="text-sm font-medium text-primary font-body cursor-pointer flex flex-col"
              >
                <span>Enable Comparison Mode</span>
                <span className="text-xs text-secondary font-normal mt-0.5">Require a second image for before/after comparison.</span>
              </label>
            </div>

            {/* Second Image Upload (Conditional) */}
            {formData.enableComparison && (
              <div className="p-4 border border-accent/20 bg-accent/5 rounded-lg">
                <ImageUpload
                  ref={image2UploadRef}
                  value={formData.image2}
                  onChange={(url) => handleChange({ target: { name: 'image2', value: url } } as any)}
                  folder="featured-prompts"
                  label="Second Image (After)"
                  required={true}
                  enableCrop={true}
                  aspectRatio={4 / 3}
                />
              </div>
            )}

            {/* Image Requirement Radio Buttons */}
            <ImageRequirementRadio
              value={formData.imageRequirement}
              onChange={handleChange}
            />

            {/* Preferred Model Selector */}
            <PromptModelSelector
              value={formData.preferredModel}
              onChange={(model) => handleChange({ target: { name: 'preferredModel', value: model } } as any)}
            />

            {/* Tags Field */}
            <TagsInput
              tags={formData.tags || []}
              tagInput={tagInput}
              onTagInputChange={setTagInput}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
              onKeyDown={handleTagInputKeyDown}
            />



            {/* Metadata (JSON) Field */}
            <div className="pt-4 border-t border-primary/10">
              {/* Metadata Checkbox */}
              <div className="flex items-center gap-3 mb-6">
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

              {formData.useMetadata && (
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
              )}
            </div>
            </>
            )}

            {/* Active Checkbox (Always Shown) */}
            <div className="flex items-center gap-3 pt-4 border-t border-primary/10">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-5 h-5 rounded border-primary/10 text-accent focus:ring-accent focus:ring-2 cursor-pointer"
              />
              <label
                htmlFor="isActive"
                className="text-sm font-medium text-primary font-body cursor-pointer flex flex-col"
              >
                <span>Active Status</span>
                <span className="text-xs text-secondary font-normal mt-0.5">Determine if this is active and visible.</span>
              </label>
            </div>

            <ErrorMessage message={error} />

            {/* Form Actions */}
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
                className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
