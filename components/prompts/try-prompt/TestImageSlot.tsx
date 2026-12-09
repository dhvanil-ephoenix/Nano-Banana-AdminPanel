'use client';

import AlbumPicker from '@/components/shared/AlbumPicker';
import LocalImageUpload from './LocalImageUpload';

export type TestImageSource = 'album' | 'device';

interface TestImageSlotProps {
  value: string;
  source: TestImageSource;
  onChange: (value: string, source: TestImageSource) => void;
  label: string;
  required?: boolean;
}

export default function TestImageSlot({
  value,
  source,
  onChange,
  label,
  required = false,
}: TestImageSlotProps) {
  const handleSourceChange = (nextSource: TestImageSource) => {
    if (nextSource === source) return;
    // Switching source clears the previous slot's value
    onChange('', nextSource);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Source Toggle */}
      <div className="inline-flex self-start items-center gap-1 p-1 bg-background rounded-lg border border-primary/10">
        <button
          type="button"
          onClick={() => handleSourceChange('album')}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
            source === 'album'
              ? 'bg-white text-primary shadow-sm border border-primary/10'
              : 'text-secondary hover:text-primary'
          }`}
        >
          From Album
        </button>
        <button
          type="button"
          onClick={() => handleSourceChange('device')}
          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
            source === 'device'
              ? 'bg-white text-primary shadow-sm border border-primary/10'
              : 'text-secondary hover:text-primary'
          }`}
        >
          Upload from Device
        </button>
      </div>

      {source === 'album' ? (
        <AlbumPicker
          value={value}
          onChange={(url) => onChange(url, 'album')}
          label={label}
          required={required}
        />
      ) : (
        <LocalImageUpload
          value={value}
          onChange={(dataUri) => onChange(dataUri, 'device')}
          label={label}
          required={required}
        />
      )}
    </div>
  );
}
