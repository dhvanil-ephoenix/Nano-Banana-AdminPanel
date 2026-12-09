'use client';

import { useState, useEffect } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { useEditOfferPlanForm } from '@/lib/hooks/useEditOfferPlanForm';
import PageHeader from '@/components/offer-plan/utils/PageHeader';
import FormInput from '@/components/offer-plan/utils/FormInput';
import FeaturesInput from '@/components/offer-plan/utils/FeaturesInput';
import ErrorMessage from '@/components/offer-plan/utils/ErrorMessage';
import FormActions from '@/components/offer-plan/utils/FormActions';
import MobilePreview from '@/components/offer-plan/utils/MobilePreview';
import ImageUpload from '@/components/shared/ImageUpload';
import { useParams } from 'next/navigation';

export default function EditOfferPlanPage() {
  const params = useParams();
  const id = params.id as string;

  const {
    loading,
    saving,
    error,
    formData,
    setFormData,
    imageUploadRef,
    featureInput,
    setFeatureInput,
    handleChange,
    handleAddFeature,
    handleRemoveFeature,
    handleSubmit,
    handleCancel,
  } = useEditOfferPlanForm(id) as any;

  const [liveBg, setLiveBg] = useState<string | null>(null);

  useEffect(() => {
    // We must read the ref inside a useEffect because useImperativeHandle updates the ref AFTER the render phase.
    if (formData && typeof formData.bgImage === 'string' && formData.bgImage.startsWith('__FILE_SELECTED__')) {
      const preview = imageUploadRef.current?.getPreview();
      if (preview) {
        setLiveBg(preview);
      }
    } else {
      setLiveBg(null);
    }
  }, [formData?.bgImage]);

  if (loading || !formData) {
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
            { label: 'Offer Plans', href: '/offer-plan' },
            { label: 'Edit Offer Plan' },
          ]}
        />

        <PageHeader
          title="Edit Offer Plan"
          description="Update promotional offer settings and scheduling"
          onBack={handleCancel}
        />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 bg-white rounded-lg border border-primary/10 p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
            {/* General Info */}
            <section className="space-y-6">
              <h3 className="text-xl font-bold text-primary border-b border-primary/10 pb-2">General Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  id="name"
                  name="name"
                  label="Internal Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Diwali Promo"
                />
                <FormInput
                  id="googleProductId"
                  name="googleProductId"
                  label="Google Product ID"
                  value={formData.googleProductId}
                  onChange={handleChange}
                  placeholder="e.g., com.example.offer.diwali"
                />
                <FormInput
                  id="order"
                  name="order"
                  label="Display Order"
                  value={formData.order}
                  onChange={handleChange}
                  type="number"
                  required
                  min={0}
                  placeholder="0"
                />
              </div>
            </section>

            {/* Display Settings */}
            <section className="space-y-6">
              <h3 className="text-xl font-bold text-primary border-b border-primary/10 pb-2">Display Settings</h3>

              {/* Background Image Upload */}
              <div className="bg-background p-6 rounded-lg border border-primary/10">
                <p className="font-bold text-primary mb-4">Background Image (Optional)</p>
                <ImageUpload
                  ref={imageUploadRef}
                  value={formData.bgImage}
                  onChange={(val) => setFormData({ ...formData, bgImage: val })}
                  folder="offer-plans"
                  enableCrop
                  aspectRatio={9/16}
                  showAspectRatioButtons
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                  id="badgeText"
                  name="badgeText"
                  label="Badge Text (Top Red Box)"
                  value={formData.badgeText}
                  onChange={handleChange}
                  required
                  placeholder="e.g., 24 HOURS ONLY!"
                />
                <FormInput
                  id="title"
                  name="title"
                  label="Main Title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="e.g., SPECIAL OFFER"
                />
                <FormInput
                  id="subtitle"
                  name="subtitle"
                  label="Subtitle"
                  value={formData.subtitle}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Just for you!"
                />
                <FormInput
                  id="buttonText"
                  name="buttonText"
                  label="Button Text (Optional)"
                  value={formData.buttonText}
                  onChange={handleChange}
                  placeholder="e.g., GET 5 IMAGES FOR ₹69"
                />
                <FormInput
                  id="price"
                  name="price"
                  label="Offer Price (₹)"
                  value={formData.price}
                  onChange={handleChange}
                  type="number"
                  required
                  min={0}
                  step={0.01}
                />
                <FormInput
                  id="originalPrice"
                  name="originalPrice"
                  label="Original Price (₹) (Optional)"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  type="number"
                  min={0}
                  step={0.01}
                />
                <FormInput
                  id="promptLimit"
                  name="promptLimit"
                  label="Prompt Limit (Images)"
                  value={formData.promptLimit}
                  onChange={handleChange}
                  type="number"
                  required
                  min={1}
                />
              </div>

              <FeaturesInput
                features={formData.features}
                newFeature={featureInput}
                onNewFeatureChange={setFeatureInput}
                onAddFeature={handleAddFeature}
                onRemoveFeature={handleRemoveFeature}
              />
            </section>

            {/* Publishing & Timing Strategy */}
            <section className="space-y-6">
              <h3 className="text-xl font-bold text-primary border-b border-primary/10 pb-2">Publishing & Timing</h3>
              
              <div className="bg-background p-6 rounded-lg border border-primary/10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="font-bold text-primary text-sm">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange as any}
                      className="w-full bg-white border border-primary/20 rounded-lg px-4 py-3 text-primary focus:outline-none focus:border-accent transition-colors"
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                    </select>
                  </div>
                  
                  <FormInput
                    id="timeLimit"
                    name="timeLimit"
                    label="Time Limit (Hours)"
                    type="number"
                    value={formData.timeLimit}
                    onChange={handleChange}
                    required
                    min={1}
                  />

                  <FormInput
                    id="showAfter"
                    name="showAfter"
                    label="Show After"
                    type="number"
                    value={formData.showAfter}
                    onChange={handleChange}
                    required
                    min={0}
                  />
                </div>
              </div>
            </section>

            <ErrorMessage message={error} />

            <FormActions
              loading={saving}
              onCancel={handleCancel}
              submitText="Update Offer Plan"
              loadingText="Updating..."
              submitIcon="check"
            />
          </form>
          </div>

          <div className="hidden xl:block xl:col-span-1">
            <MobilePreview formData={formData} liveBgImage={liveBg} />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
