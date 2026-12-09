'use client';

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Icons } from '@/config/icons';
import ImageCropper from './ImageCropper';
import { useToast } from './Toast';
import { ImageMap } from '@/lib/types/common.types';
import { getImageUrl } from '@/lib/utils/image.utils';

interface ImageUploadProps {
  value?: string | ImageMap;
  onChange: (url: string) => void;
  onFileSelect?: (file: File | null) => void;
  folder?: string;
  label?: string;
  required?: boolean;
  optional?: boolean;
  enableCrop?: boolean;
  aspectRatio?: number;
  circularCrop?: boolean;
  showAspectRatioButtons?: boolean;
  uniqueId?: string;
}

export interface ImageUploadRef {
  uploadFile: (explicitKey?: string) => Promise<ImageMap>;
  getPreview: () => string | null;
  getFile: () => File | null;
  setFile: (file: File, previewUrl: string) => void;
}

const ImageUpload = forwardRef<ImageUploadRef, ImageUploadProps>(function ImageUpload({
  value,
  onChange,
  onFileSelect,
  folder = 'prompts',
  label = 'Upload Image',
  required = false,
  optional = false,
  enableCrop = false,
  aspectRatio,
  circularCrop = false,
  showAspectRatioButtons = true,
  uniqueId = '',
}, ref) {
  const [uploadMode, setUploadMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    typeof value === 'string' ? value : (value ? getImageUrl(value) : null)
  );
  const [error, setError] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [urlInput, setUrlInput] = useState<string>(
    typeof value === 'string' 
      ? (value.startsWith('__FILE_SELECTED__') ? '' : value)
      : (value?.url || '')
  );
  const [isValidating, setIsValidating] = useState(
    !!value && (typeof value === 'string' ? !value.startsWith('__FILE_SELECTED__') : true)
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loadAttemptedUrls = useRef<Set<string>>(new Set());
  const { showToast } = useToast();

  // Update preview when value changes from parent
  useEffect(() => {
    const currentUrl = typeof value === 'string' ? value : getImageUrl(value);
    
    // Handle when value has an actual URL
    if (value && currentUrl !== preview && !currentUrl.startsWith('__FILE_SELECTED__')) {
      // Check if we've already tried to load this URL and it failed
      if (loadAttemptedUrls.current.has(currentUrl)) {
        // Already tried and failed - show error state without retrying
        setPreview(currentUrl);
        setUrlInput(currentUrl);
        setImageLoaded(false);
        setImageLoadError(true);
        setIsValidating(false);
        setError('Unable to load this image. The URL may be blocked or invalid.');
      } else {
        // First attempt - try to load
        setPreview(currentUrl);
        setUrlInput(currentUrl);
        setImageLoaded(false);
        setImageLoadError(false);
        setIsValidating(true);
      }
    }
    // Handle when value becomes empty/null/undefined
    // IMPORTANT: Don't wipe preview if it's a local file selection (base64)
    else if (!value && preview && !preview.startsWith('data:')) {
      setPreview(null);
      setUrlInput('');
      setImageLoaded(false);
      setImageLoadError(false);
      setIsValidating(false);
      loadAttemptedUrls.current.clear();
    }
  }, [value, preview]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const processFile = (file: File) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      showToast('Please select a valid image file (JPG, PNG, GIF, WebP, or SVG)', 'error');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be less than 5MB', 'error');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;

      if (enableCrop) {
        setImageToCrop(result);
        setShowCropper(true);
      } else {
        setSelectedFile(file);
        setPreview(result);
        setImageLoaded(true);
        setImageLoadError(false);

        if (onFileSelect) {
          onFileSelect(file);
        }

        onChange(`__FILE_SELECTED__${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processFile(file);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleCropComplete = (croppedBlob: Blob, croppedUrl: string) => {
    const originalFile = fileInputRef.current?.files?.[0];
    const fileName = originalFile?.name || 'cropped-image.jpg';
    const croppedFile = new File([croppedBlob], fileName, { type: 'image/jpeg' });

    // Convert blob to base64 for preview instead of using blob URL
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;

      setSelectedFile(croppedFile);
      setPreview(base64String);  // Use base64 instead of blob URL
      setImageLoaded(true);
      setImageLoadError(false);
      setShowCropper(false);
      setImageToCrop(null);

      if (onFileSelect) {
        onFileSelect(croppedFile);
      }

      onChange(`__FILE_SELECTED__${fileName}`);
    };
    reader.readAsDataURL(croppedBlob);
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    setImageToCrop(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    setPreview(null);
    setSelectedFile(null);
    setImageLoaded(false);
    setImageLoadError(false);
    setIsValidating(false);
    setUrlInput('');
    setError(null);
    onChange('');
    if (onFileSelect) {
      onFileSelect(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Upload function
  const uploadFile = async (explicitKey?: string): Promise<ImageMap> => {

    // If no file selected but preview is base64, convert it to File first
    if (!selectedFile && preview && preview.startsWith('data:')) {
      try {
        // Extract filename from the base64 data or use default
        const mimeMatch = preview.match(/data:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const extension = mime.split('/')[1] || 'jpg';
        const filename = `image-${Date.now()}.${extension}`;

        // Convert base64 to blob
        const response = await fetch(preview);
        const blob = await response.blob();
        const file = new File([blob], filename, { type: mime });

        setSelectedFile(file);

        // Continue with upload using the newly created file
        return await uploadFileToS3(file, explicitKey);
      } catch (err: any) {
        console.error('Error converting base64 to file:', err);
        throw new Error('Failed to prepare image for upload');
      }
    }

    if (!selectedFile) {
      console.error('No file selected and no base64 preview available');
      throw new Error('No file selected');
    }

    return await uploadFileToS3(selectedFile, explicitKey);
  };

  // Helper function to upload file to S3
  const uploadFileToS3 = async (file: File, explicitKey?: string): Promise<ImageMap> => {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      if (explicitKey) {
        formData.append('explicitKey', explicitKey);
      }

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        const imageMap: ImageMap = {
          isS3: true,
          key: data.key,
          url: data.url
        };
        onChange(data.url);
        setPreview(data.url);
        setSelectedFile(null);
        return imageMap;
      } else {
        throw new Error(data.message || 'Upload failed');
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload image');
      throw err;
    } finally {
      setUploading(false);
    }
  };

  // Method to programmatically set file and preview (for restoring from sessionStorage)
  const setFile = (file: File, previewUrl: string) => {
    setSelectedFile(file);
    setPreview(previewUrl);
    setImageLoaded(true);
    setImageLoadError(false);
    setIsValidating(false);
  };

  // Expose uploadFile, getPreview, and setFile via ref
  useImperativeHandle(ref, () => ({
    uploadFile,
    getPreview: () => preview,
    getFile: () => selectedFile,
    setFile,
  }), [selectedFile, folder, preview]);

  const options = [
    { value: 'upload', label: 'Upload Image', icon: Icons.upload, isDisabled: false },
    { value: 'url', label: 'Direct URL', icon: Icons.link, isDisabled: true },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-primary/10">
        <label className="block text-sm font-semibold text-primary font-body">
          {label}{' '}
          {required && <span className="text-secondary">*</span>}
          {optional && <span className="text-secondary/50">(Optional)</span>}
        </label>
        <div className="flex-shrink-0 h-7.5 flex items-center">
          {preview && !preview.startsWith('__FILE_SELECTED__') && (
            <a
              href={preview}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center px-4 py-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-all border border-accent/20"
              title="Open in new tab"
            >
              <Icons.link size={18} />
            </a>
          )}
        </div>
      </div>

      {/* Preview */}
      {preview && imageLoaded && (
        <div className="relative w-full mb-3">
          <div className="relative flex items-center justify-center w-full h-96 rounded-lg overflow-hidden border border-primary/10 bg-white">
            {/* Blurred Background */}
            <img
              src={preview}
              alt=""
              className="absolute inset-0 w-full h-full object-cover blur-md opacity-90 scale-110"
              aria-hidden="true"
            />
            {/* Main Preview Image */}
            <img
              src={preview}
              alt="Preview"
              className="relative z-10 max-w-full max-h-full object-contain"
              onError={() => {
                setImageLoadError(true);
                setImageLoaded(false);
                setError('Invalid image URL. Please check the URL and try again.');
                setPreview(null);
              }}
              onLoad={() => {
                setImageLoadError(false);
                setImageLoaded(true);
                setError(null);
              }}
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute z-20 top-2 right-2 p-2 bg-background/40 text-primary rounded-lg hover:bg-background/90 transition-colors shadow-lg cursor-pointer"
              title="Remove image"
            >
              <Icons.close size={16} />
            </button>
          </div>
          {selectedFile && (
            <div className="flex items-center gap-2 mt-2 p-2 bg-accent/10 border border-accent/20 rounded-lg">
              <Icons.info size={16} className="text-accent" />
              <p className="text-xs text-primary font-body">
                <strong>{selectedFile.name}</strong> • {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {isValidating && preview && !imageLoaded && (
        <div className="relative w-full mb-3">
          <div className="relative flex items-center justify-center w-full h-26 rounded-lg border border-primary/10 bg-background">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
              <p className="text-sm font-medium text-primary font-body">Loading image preview...</p>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 p-2 bg-background/40 text-primary rounded-lg hover:bg-background/90 transition-colors shadow-lg cursor-pointer"
              title="Cancel"
            >
              <Icons.close size={16} />
            </button>
          </div>
          <img
            src={preview}
            alt="Validating"
            className="hidden"
            onError={() => {
              // Mark this URL as attempted to prevent infinite retry
              if (preview) {
                loadAttemptedUrls.current.add(preview);
              }
              setImageLoadError(true);
              setImageLoaded(false);
              setIsValidating(false);
              setError('Unable to load this image. The URL may be blocked or invalid.');
              // DON'T set preview to null - keep it to show the error state
            }}
            onLoad={() => {
              setImageLoadError(false);
              setImageLoaded(true);
              setIsValidating(false);
              setError(null);
            }}
          />
        </div>
      )}

      {/* Failed Image State - Show error but keep the URL */}
      {preview && !imageLoaded && !isValidating && imageLoadError && (
        <div className="relative w-full mb-3">
          <div className="relative flex items-center justify-center w-full h-96 rounded-lg border-2 border-dashed border-red-300 bg-red-50">
            <div className="flex flex-col items-center gap-3 p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                <Icons.alert size={32} className="text-secondary-500" />
              </div>
              <div>
                <p className="text-sm font-semibold text-red-700 mb-1">
                  Unable to Load Image
                </p>
                <p className="text-xs text-red-600 mb-3">
                  This image URL is blocked or invalid. You can keep it or upload a new image.
                </p>
                <p className="text-xs text-gray-600 break-all px-4 max-w-md">
                  {preview}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 p-2 bg-white text-red-600 rounded-lg hover:bg-red-100 transition-colors shadow-lg cursor-pointer border border-red-300"
              title="Remove and upload new image"
            >
              <Icons.close size={16} />
            </button>
          </div>
          <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800">
              <strong>Note:</strong> External images (Google, Apple, etc.) may be blocked by browser security.
              The URL will still be saved, but you may upload a new image for better compatibility.
            </p>
          </div>
        </div>
      )}

      {/* Mode Toggle */}
      {!preview && (
        <ul className="items-center w-full text-sm font-medium text-primary bg-background border border-primary/10 rounded-lg sm:flex mb-3">
          {options.map((option, index) => {
            const IconComponent = option.icon;
            return (
              <li
                key={option.value}
                className={`w-full ${index < options.length - 1 ? 'border-b border-primary/10 sm:border-b-0 sm:border-r' : ''
                  } ${option.isDisabled ? 'opacity-50' : ''}`}
              >
                <div className="flex items-center ps-3">
                  <input
                    id={`upload-mode-${option.value}-${uniqueId || folder}`}
                    type="radio"
                    value={option.value}
                    name={`uploadMode-${uniqueId || folder}`}
                    checked={uploadMode === option.value}
                    onChange={(e) => !option.isDisabled && setUploadMode(e.target.value as 'upload' | 'url')}
                    disabled={option.isDisabled}
                    className={`w-4 h-4 border-2 border-primary/30 bg-white rounded-full appearance-none focus:ring-2 focus:ring-accent/20 focus:outline-none transition-all checked:bg-accent checked:border-accent ${option.isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                  />
                  <label
                    htmlFor={option.isDisabled ? undefined : `upload-mode-${option.value}-${uniqueId || folder}`}
                    className={`w-full py-3 select-none ms-2 text-sm font-medium text-primary font-body flex items-center gap-2 ${option.isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                  >
                    <IconComponent size={16} />
                    {option.label}
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Upload Section */}
      {!preview && uploadMode === 'upload' && (
        <div className="mb-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml"
            onChange={handleFileSelect}
            className="hidden"
            id={`file-upload-${folder}`}
            disabled={uploading}
          />
          <label
            htmlFor={`file-upload-${folder}`}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-3 w-full h-92 px-4 py-8 rounded-lg border-2 border-dashed transition-all duration-200 cursor-pointer ${isDragging
              ? 'border-accent bg-accent/10 scale-[1.02]'
              : 'border-primary/20 bg-background hover:bg-accent/5 hover:border-accent'
              } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
                <span className="text-base font-medium text-primary font-body">Uploading...</span>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
                  <Icons.upload size={32} className="text-accent" />
                </div>
                <div className="text-center">
                  <p className="text-base font-semibold text-primary font-body mb-1">
                    {enableCrop ? 'Choose Image to Crop & Rotate' : 'Choose Image from PC'}
                  </p>
                  <p className="text-sm text-secondary font-body">
                    or drag and drop here
                  </p>
                </div>
                <div className="px-4 py-2 bg-accent text-white rounded-lg font-medium text-sm">
                  Browse Files
                </div>
              </>
            )}
          </label>
          <p className="text-xs text-secondary/70 mt-2 font-body text-center">
            Max 5MB • Supported: JPG, PNG, GIF, WebP, SVG
            {enableCrop && ' • Crop & Rotate enabled'}
          </p>
        </div>
      )}

      {/* Direct URL Section */}
      {!preview && uploadMode === 'url' && (
        <div className="mb-3">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => {
              const url = e.target.value;
              setUrlInput(url);
              setImageLoadError(false);
              setError(null);

              if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
              }

              if (!url.trim()) {
                setPreview(null);
                setImageLoaded(false);
                setIsValidating(false);
                onChange('');
                if (onFileSelect) {
                  onFileSelect(null);
                }
                return;
              }

              debounceTimerRef.current = setTimeout(() => {
                setPreview(url);
                setIsValidating(true);
                setImageLoaded(false);
                setSelectedFile(null);
                
                // Still send string to parent for UI state
                onChange(url);
                
                if (onFileSelect) {
                  onFileSelect(null);
                }
              }, 1000);
            }}
            placeholder="https://example.com/image.jpg"
            className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
          <p className={`text-xs mt-2 font-body ${imageLoadError ? 'text-secondary-500' : 'text-secondary/70'
            }`}>
            {imageLoadError
              ? 'Invalid image URL. Please check the URL and try again.'
              : 'Paste the direct URL of your image'}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && !imageLoadError && (
        <div className="flex items-center gap-2 p-3 bg-secondary/10 border border-secondary/20 rounded-lg mb-3">
          <Icons.alert size={16} className="text-secondary flex-shrink-0" />
          <p className="text-sm text-secondary font-body">{error}</p>
        </div>
      )}

      {/* Image Cropper Modal */}
      {showCropper && imageToCrop && (
        <ImageCropper
          imageSrc={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={aspectRatio}
          circularCrop={circularCrop}
          showAspectRatioButtons={showAspectRatioButtons}
        />
      )}
    </div>
  );
});

export default ImageUpload;
