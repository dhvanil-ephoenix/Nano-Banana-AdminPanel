'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAddAlbumImageForm } from '@/lib/hooks/useAddAlbumImageForm';
import FormInput from '@/components/prompts/utils/FormInput';
import FormTextarea from '@/components/prompts/utils/FormTextarea';
import TagsInput from '@/components/prompts/utils/TagsInput';
import ImageUpload from '@/components/shared/ImageUpload';
import FormActions from '@/components/prompts/utils/FormActions';
import ErrorMessage from '@/components/prompts/utils/ErrorMessage';

export default function AddAlbumImagePage() {
    const {
        loading,
        error,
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
        setFormData,
    } = useAddAlbumImageForm();

    return (
        <AdminLayout>
            <div className="w-full">
                {/* Breadcrumbs */}
                <Breadcrumbs
                    items={[
                        { label: 'Album', href: '/album' },
                        { label: 'Add Image' }
                    ]}
                />

                {/* Page Header */}
                <div className="mb-6">
                    <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
                    >
                        <Icons.arrowLeft size={20} />
                        <span className="font-body text-sm">Back to Album</span>
                    </button>
                    <h1 className="text-4xl font-bold text-primary font-heading">
                        Add New Image
                    </h1>
                    <p className="text-secondary mt-2 font-body">
                        Upload a new image and set its metadata
                    </p>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-lg border border-primary/10 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <FormInput
                            id="name"
                            name="name"
                            label="Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="Enter a descriptive name for the image..."
                        />

                        <FormTextarea
                            id="description"
                            name="description"
                            label="Description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Enter an optional description..."
                            optional
                        />

                        <ImageUpload
                            ref={imageUploadRef}
                            value={formData.image}
                            onChange={(url) => setFormData(prev => ({ ...prev, image: url }))}
                            folder="album"
                            label="Album Image"
                            required={true}
                            enableCrop={true}
                            aspectRatio={4 / 3}
                        />

                        <TagsInput
                            tags={formData.tags}
                            tagInput={tagInput}
                            onTagInputChange={setTagInput}
                            onAddTag={handleAddTag}
                            onRemoveTag={handleRemoveTag}
                            onKeyDown={handleTagInputKeyDown}
                        />

                        <ErrorMessage message={error} />

                        <FormActions
                            loading={loading}
                            onCancel={handleCancel}
                            submitText="Add to Album"
                            loadingText="Saving..."
                        />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
