'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useAddCategoryForm } from '@/lib/hooks/useAddCategoryForm';
import PageHeader from '@/components/categories/utils/PageHeader';
import FormInput from '@/components/categories/utils/FormInput';
import FormActions from '@/components/categories/utils/FormActions';
import SubcategoriesSection from '@/components/categories/utils/SubcategoriesSection';
import ImageUpload from '@/components/shared/ImageUpload';
import TagsInput from '@/components/prompts/utils/TagsInput';

export default function AddCategoryPage() {
  const {
    loading,
    formData,
    imageUploadRef,
    tagInput,
    setTagInput,
    handleChange,
    handleAddTag,
    handleRemoveTag,
    handleTagInputKeyDown,
    handleSubcategoryChange,
    addSubcategory,
    removeSubcategory,
    handleSubmit,
    handleCancel,
  } = useAddCategoryForm();

  return (
    <AdminLayout>
      <div className="w-full">
        <Breadcrumbs 
          items={[
            { label: 'Categories', href: '/categories' },
            { label: 'Add Category' }
          ]} 
        />

        <PageHeader
          title="Add New Category"
          description="Create a new category"
          onBack={handleCancel}
        />

        <div className="bg-white rounded-lg border border-primary/10 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormInput
                id="name"
                name="name"
                label="Category Name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Enter category name"
              />

              <FormInput
                id="order"
                name="order"
                label="Current Order"
                value={formData.order}
                onChange={handleChange}
                type="number"
                required
                min="0"
                placeholder="0"
              />

              <FormInput
                id="defaultOrder"
                name="defaultOrder"
                label="Default Order"
                value={formData.defaultOrder ?? 0}
                onChange={handleChange}
                type="number"
                required
                min="0"
                placeholder="0"
              />

              <div className="flex flex-col justify-center">
                <label className="flex items-center gap-3 cursor-pointer p-4 border border-primary/10 rounded-lg hover:bg-background/50 transition-colors">
                  <div className="relative flex items-center">
                    <input
                      type="checkbox"
                      id="shuffleLock"
                      name="shuffleLock"
                      checked={formData.shuffleLock}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-secondary/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                  </div>
                  <div>
                    <div className="font-semibold text-primary">Shuffle Lock</div>
                    <div className="text-xs text-secondary">Exclude this category from random reshuffling</div>
                  </div>
                </label>
              </div>
            </div>

            <ImageUpload
              ref={imageUploadRef}
              value={formData.image}
              onChange={(url) => handleChange({ target: { name: 'image', value: url } } as any)}
              folder="categories"
              label="Category Icon"
              required={true}
              enableCrop={true}
              aspectRatio={1}
            />

            <TagsInput
              tags={formData.tags}
              tagInput={tagInput}
              onTagInputChange={setTagInput}
              onAddTag={handleAddTag}
              onRemoveTag={handleRemoveTag}
              onKeyDown={handleTagInputKeyDown}
            />

            <SubcategoriesSection
              subcategories={formData.subcategories}
              onSubcategoryChange={handleSubcategoryChange}
              onAddSubcategory={addSubcategory}
              onRemoveSubcategory={removeSubcategory}
            />

            <FormActions
              loading={loading}
              onCancel={handleCancel}
              submitText="Create Category"
              loadingText="Creating..."
              submitIcon="check"
            />
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
