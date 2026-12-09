'use client';

import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useEditAlbumImageForm } from '@/lib/hooks/useEditAlbumImageForm';
import FormInput from '@/components/prompts/utils/FormInput';
import FormTextarea from '@/components/prompts/utils/FormTextarea';
import TagsInput from '@/components/prompts/utils/TagsInput';
import ImageUpload from '@/components/shared/ImageUpload';
import FormActions from '@/components/prompts/utils/FormActions';
import ErrorMessage from '@/components/prompts/utils/ErrorMessage';
import { useParams } from 'next/navigation';

export default function EditAlbumImagePage() {
    const params = useParams();
    const id = params.id as string;

    const {
        loading,
        fetching,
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
    } = useEditAlbumImageForm(id);

    if (fetching) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center py-32">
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
                        { label: 'Album', href: '/album' },
                        { label: 'Edit Image' }
                    ]}
                />

                <div className="mb-6">
                    <button
                        onClick={handleCancel}
                        className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
                    >
                        <Icons.arrowLeft size={20} />
                        <span className="font-body text-sm">Back to Album</span>
                    </button>
                    <h1 className="text-4xl font-bold text-primary font-heading">
                        Edit Image
                    </h1>
                    <p className="text-secondary mt-2 font-body">
                        Update image metadata and details
                    </p>
                </div>

                <div className="bg-white rounded-lg border border-primary/10 p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <FormInput
                            id="name"
                            name="name"
                            label="Name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="Enter image name..."
                        />

                        <FormTextarea
                            id="description"
                            name="description"
                            label="Description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Enter description..."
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
                            submitText="Update Image"
                            loadingText="Updating..."
                            submitIcon="check"
                        />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
