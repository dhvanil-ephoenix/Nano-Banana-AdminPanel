'use client';

import { Icons } from '@/config/icons';

interface ImageApiDocSettingsProps {
  id?: string;
  name?: string;
  imageGenerationApiDoc: string;
  isEditing: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ImageApiDocSettings({
  id = "imageGenerationApiDoc",
  name = "imageGenerationApiDoc",
  imageGenerationApiDoc,
  isEditing,
  onChange,
}: ImageApiDocSettingsProps) {
  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Icons.fileText size={20} className="text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary font-heading">
            API Documentation
          </h2>
          <p className="text-sm text-secondary font-body">
            Link to technical guides and references
          </p>
        </div>
      </div>
      
      <div>
        <label
          htmlFor="imageGenerationApiDoc"
          className="block text-sm font-semibold text-primary mb-2 font-body"
        >
          Documentation URL
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <Icons.link size={18} className="text-secondary" />
            </div>
            <input
              type="url"
              id={id}
              name={name}
              value={imageGenerationApiDoc || ''}
              onChange={onChange}
              disabled={!isEditing}
              className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed"
              placeholder="https://docs.example.com"
            />
          </div>
          {imageGenerationApiDoc && (
            <a
              href={imageGenerationApiDoc}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center px-4 py-3 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-all border border-accent/20"
              title="Open documentation"
            >
              <Icons.link size={18} />
            </a>
          )}
        </div>
        <p className="text-xs text-secondary mt-1 font-body">
          Link to the developer documentation for this API
        </p>
      </div>
    </div>
  );
}
