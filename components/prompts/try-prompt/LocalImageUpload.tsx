'use client';

import { useRef } from 'react';
import { Icons } from '@/config/icons';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

interface LocalImageUploadProps {
  value?: string; // base64 data URI, held in memory only — never uploaded
  onChange: (dataUri: string) => void;
  label?: string;
  required?: boolean;
}

export default function LocalImageUpload({
  value,
  onChange,
  label = 'Upload from Device',
  required = false,
}: LocalImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const showError = (message: string) => {
    if (errorRef.current) {
      errorRef.current.textContent = message;
    }
  };

  const processFile = (file: File) => {
    showError('');

    if (!file.type.startsWith('image/')) {
      showError('Please select an image file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      showError('Image must be smaller than 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onChange(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // Allow re-selecting the same file
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-primary font-heading mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div
        onClick={() => !value && inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-4
          transition-all duration-200 aspect-video w-full overflow-hidden
          ${value
            ? 'border-accent/40 bg-accent/5 cursor-default'
            : 'border-primary/10 hover:border-accent/40 hover:bg-accent/5 cursor-pointer group'
          }
        `}
      >
        {value ? (
          <>
            <img
              src={value}
              alt=""
              className="absolute inset-0 w-full h-full object-cover blur-md opacity-90 scale-110"
              aria-hidden="true"
            />
            <img src={value} alt="Selected" className="absolute inset-0 w-full h-full object-contain" />
            <div className="relative z-10 flex flex-col items-center gap-1">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-primary shadow-lg ring-4 ring-accent/20">
                <Icons.check size={20} strokeWidth={3} />
              </div>
              <span className="text-xs font-bold text-primary drop-shadow-md">Selected from Device</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 text-secondary transition-colors">
            <div className="w-12 h-12 rounded-full bg-primary/5 flex items-center justify-center group-hover:bg-accent/10 transition-colors">
              <Icons.upload size={24} className="group-hover:text-accent transition-colors" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-primary group-hover:text-accent transition-colors">
                Click or drop an image
              </p>
              <p className="text-xs text-secondary">Used for this test only — never stored</p>
            </div>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      <p ref={errorRef} className="text-xs text-red-600 mt-1 font-body empty:mt-0" />

      {value && (
        <div className="flex items-center gap-2 mt-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-accent/10 text-accent border border-accent/20 rounded-lg text-sm font-semibold hover:bg-accent/20 transition-all"
          >
            <Icons.refresh size={15} />
            <span>Change Image</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-secondary/10 text-secondary border border-secondary/20 rounded-lg text-sm font-semibold hover:bg-secondary/20 transition-all"
          >
            <Icons.close size={15} />
            <span>Remove</span>
          </button>
        </div>
      )}
    </div>
  );
}
