'use client';

import { useState, useEffect } from 'react';
import { Icons } from '@/config/icons';
import { ModelConfig } from '@/lib/types/app-settings.types';
import {
  MODEL_PROVIDERS,
  AVAILABLE_MODELS,
  getProviderLabel,
  getModelLabel,
  getModelsForProvider
} from '@/lib/constants/models';
import ConfirmModal from '@/components/ConfirmModal';
import ForceDefaultModelModal from '@/components/app-settings/ForceDefaultModelModal';
import { useToast } from '@/components/shared/Toast';

interface ModelSettingsProps {
  defaultModel: ModelConfig;
  forceDefaultModel: boolean;
  fallbackModelSequence: ModelConfig[];
  isEditing: boolean;
  onDefaultModelChange: (model: ModelConfig) => void;
  onToggleChange: (checked: boolean) => void;
  onSequenceChange: (sequence: ModelConfig[]) => void;
}

export default function ModelSettings({
  defaultModel,
  forceDefaultModel,
  fallbackModelSequence,
  isEditing,
  onDefaultModelChange,
  onToggleChange,
  onSequenceChange,
}: ModelSettingsProps) {
  const { showToast } = useToast();
  const [newModelProvider, setNewModelProvider] = useState('');
  const [newModelName, setNewModelName] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [showForceConfirm, setShowForceConfirm] = useState(false);
  const [pendingForceValue, setPendingForceValue] = useState(false);

  // Reset model selection when provider changes
  useEffect(() => {
    setNewModelName('');
  }, [newModelProvider]);

  const handleForceToggleClick = () => {
    if (!isEditing) return;

    const newValue = !forceDefaultModel;

    // Show confirmation when enabling Force Default Model
    if (newValue) {
      setPendingForceValue(newValue);
      setShowForceConfirm(true);
    } else {
      // Directly disable without confirmation
      onToggleChange(newValue);
    }
  };

  const handleConfirmForce = () => {
    onToggleChange(pendingForceValue);
    setShowForceConfirm(false);
  };

  const handleCancelForce = () => {
    setShowForceConfirm(false);
    setPendingForceValue(false);
  };

  const handleAddModel = () => {
    if (!isEditing) return;

    if (newModelProvider && newModelName) {
      // Check for duplicates
      const isDuplicate = fallbackModelSequence.some(
        m => m.provider === newModelProvider && m.model === newModelName
      );

      if (isDuplicate) {
        showToast('This model is already in the sequence', 'warning');
        return;
      }

      // Check if it's the same as default
      if (defaultModel.provider === newModelProvider && defaultModel.model === newModelName) {
        showToast('This model is already set as default model', 'warning');
        return;
      }

      onSequenceChange([
        ...fallbackModelSequence,
        { provider: newModelProvider, model: newModelName }
      ]);
      setNewModelProvider('');
      setNewModelName('');
      showToast('Model added to fallback sequence', 'success');
    }
  };

  const handleRemoveModel = (index: number) => {
    if (!isEditing) return;

    const newSequence = fallbackModelSequence.filter((_, i) => i !== index);
    onSequenceChange(newSequence);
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

    const newSequence = [...fallbackModelSequence];
    const draggedItem = newSequence[draggedIndex];
    newSequence.splice(draggedIndex, 1);
    newSequence.splice(index, 0, draggedItem);

    onSequenceChange(newSequence);

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Icons.cpu size={20} className="text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary font-heading">
            AI Model Configuration
          </h2>
          <p className="text-sm text-secondary font-body">
            Configure image generation models and fallback sequence
          </p>
        </div>
      </div>

      {/* Default Model Configuration */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-primary mb-3 font-body">
          Default Model <span className="text-secondary">*</span>
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Provider Dropdown */}
          <div>
            <label className="block text-xs font-medium text-secondary mb-2 font-body">
              Provider
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Icons.zap size={18} className="text-accent" />
              </div>
              <select
                value={defaultModel?.provider || ''}
                onChange={(e) => onDefaultModelChange({
                  provider: e.target.value,
                  model: defaultModel?.model || ''
                })}
                disabled={!isEditing}
                className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
              >
                <option value="">Select Provider</option>
                {Object.values(MODEL_PROVIDERS).map((provider) => (
                  <option key={provider} value={provider}>
                    {getProviderLabel(provider)}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Icons.chevronDown size={16} className="text-secondary" />
              </div>
            </div>
          </div>

          {/* Model Dropdown */}
          <div>
            <label className="block text-xs font-medium text-secondary mb-2 font-body">
              Model
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Icons.cpu size={18} className="text-accent" />
              </div>
              <select
                value={defaultModel?.model || ''}
                onChange={(e) => onDefaultModelChange({
                  provider: defaultModel?.provider || '',
                  model: e.target.value
                })}
                disabled={!isEditing || !defaultModel?.provider}
                className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
              >
                <option value="">Select Model</option>
                {defaultModel?.provider && getModelsForProvider(defaultModel.provider).map((model) => (
                  <option key={model.value} value={model.value}>
                    {model.label}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Icons.chevronDown size={16} className="text-secondary" />
              </div>
            </div>
          </div>
        </div>

        {/* Display selected model or warning */}
        {defaultModel?.provider && defaultModel?.model ? (
          <div className="mt-3 p-3 bg-accent/10 border border-accent/20 rounded-lg">
            <p className="text-xs text-secondary font-body">
              <strong>Selected:</strong> {getProviderLabel(defaultModel.provider)} - {getModelLabel(defaultModel.provider, defaultModel.model)}
            </p>
          </div>
        ) : defaultModel?.provider && !defaultModel?.model ? (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-300 rounded-lg">
            <div className="flex items-start gap-2">
              <p className="text-xs text-yellow-800 font-body">
                <strong>Warning:</strong> Please select a model for {getProviderLabel(defaultModel.provider)}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-3 p-3 bg-red-50 border border-red-300 rounded-lg">
            <div className="flex items-start gap-2">
              <p className="text-xs text-red-800 font-body">
                <strong>Required:</strong> Please select both provider and model for default AI model configuration
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Force Default Model Toggle */}
      <div className="mb-6">
        <label className="block text-sm font-semibold text-primary mb-3 font-body">
          Force Default Model
        </label>
        <div className="flex items-center gap-3 p-4 bg-white border border-primary/10 rounded-lg">
          <button
            type="button"
            onClick={handleForceToggleClick}
            disabled={!isEditing}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${forceDefaultModel ? 'bg-accent' : 'bg-gray-300'
              }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${forceDefaultModel ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
          </button>
          <div className="flex-1">
            <p className="text-sm font-semibold text-primary font-body">
              {forceDefaultModel ? 'Enabled' : 'Disabled'}
            </p>
            <p className="text-xs text-secondary font-body">
              {forceDefaultModel
                ? 'Always use default model only'
                : 'Use fallback models if default fails'}
            </p>
          </div>
        </div>
      </div>

      {/* Fallback Model Sequence - Always visible */}
      <div>
        <label className="block text-sm font-semibold text-primary mb-2 font-body">
          Fallback Model Sequence
        </label>
        <p className="text-xs text-secondary mb-3 font-body">
          Additional models to try in order if default model fails
        </p>

        {/* Model List */}
        {fallbackModelSequence && fallbackModelSequence.length > 0 ? (
          <div className="space-y-2 mb-3">
            {fallbackModelSequence.map((modelConfig, index) => (
              <div
                key={`${modelConfig.provider}-${modelConfig.model}-${index}`}
                draggable={isEditing}
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                className={`group flex items-center gap-3 p-3 bg-white rounded-lg border transition-all duration-200 ${isEditing ? 'cursor-move hover:border-accent hover:shadow-sm' : 'cursor-default border-primary/10'
                  } ${draggedIndex === index ? 'opacity-40 scale-95' : 'opacity-100 scale-100'} ${dragOverIndex === index && draggedIndex !== index ? 'border-accent border-dashed bg-accent/5' : 'border-primary/10'
                  }`}
              >
                {/* Drag Handle */}
                {isEditing && (
                  <div className="flex-shrink-0 p-1 bg-secondary/10 rounded group-hover:bg-accent/20 transition-colors">
                    <Icons.menu size={16} className="text-secondary group-hover:text-accent transition-colors" />
                  </div>
                )}

                {/* Order Number */}
                <div className="flex-shrink-0 w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-accent">{index + 1}</span>
                </div>

                {/* Model Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-primary font-body truncate">
                    {getProviderLabel(modelConfig.provider)}
                  </p>
                  <p className="text-xs text-secondary font-body truncate">
                    {getModelLabel(modelConfig.provider, modelConfig.model)}
                  </p>
                </div>

                {/* Remove Button */}
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => handleRemoveModel(index)}
                    className="flex-shrink-0 p-2 text-secondary hover:text-white hover:bg-secondary rounded-lg transition-all"
                    title="Remove model"
                  >
                    <Icons.trash size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 bg-gradient-to-br from-background to-secondary/5 rounded-lg border border-dashed border-primary/20 mb-3">
            <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mb-3">
              <Icons.layers size={24} className="text-secondary" />
            </div>
            <p className="text-sm text-secondary font-body text-center">
              No fallback models configured
            </p>
            {isEditing && (
              <p className="text-xs text-secondary/70 font-body text-center mt-1">
                Add models below to create a fallback sequence
              </p>
            )}
          </div>
        )}

        {/* Add Model Form */}
        {isEditing && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Provider Dropdown */}
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icons.zap size={18} className="text-secondary" />
                </div>
                <select
                  value={newModelProvider}
                  onChange={(e) => setNewModelProvider(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 appearance-none"
                >
                  <option value="">Select Provider</option>
                  {Object.values(MODEL_PROVIDERS).map((provider) => (
                    <option key={provider} value={provider}>
                      {getProviderLabel(provider)}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icons.chevronDown size={16} className="text-secondary" />
                </div>
              </div>

              {/* Model Dropdown */}
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icons.cpu size={18} className="text-secondary" />
                </div>
                <select
                  value={newModelName}
                  onChange={(e) => setNewModelName(e.target.value)}
                  disabled={!newModelProvider}
                  className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed appearance-none"
                >
                  <option value="">Select Model</option>
                  {newModelProvider && getModelsForProvider(newModelProvider).map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <Icons.chevronDown size={16} className="text-secondary" />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddModel}
              disabled={!newModelProvider || !newModelName}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Icons.plus size={18} />
              <span>Add to Fallback Sequence</span>
            </button>
          </div>
        )}

        {/* Info Box */}
        {!isEditing && fallbackModelSequence && fallbackModelSequence.length > 0 && (
          <div className="mt-4 p-4 bg-gradient-to-r from-accent/10 to-accent/5 border border-accent/20 rounded-lg">
            <div className="flex items-start gap-3">
              <Icons.info size={20} className="text-accent flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-primary font-body mb-1">
                  Fallback Sequence Order
                </p>
                <p className="text-xs text-secondary font-body">
                  If the default model fails, the system will try these models in the order shown above.
                  Click <strong>Edit Settings</strong> to reorder or manage the sequence.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Force Default Model */}
      <ForceDefaultModelModal
        isOpen={showForceConfirm}
        onClose={handleCancelForce}
        onConfirm={handleConfirmForce}
      />
    </div>
  );
}
