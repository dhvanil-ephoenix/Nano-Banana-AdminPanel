'use client';

import { Icons } from '@/config/icons';

interface ImageEndpointSettingsProps {
  id?: string;
  name?: string;
  imageGenerationEndpoint: string;
  isEditing: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ImageEndpointSettings({
  id = "imageGenerationEndpoint",
  name = "imageGenerationEndpoint",
  imageGenerationEndpoint,
  isEditing,
  onChange,
}: ImageEndpointSettingsProps) {
  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Icons.zap size={20} className="text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary font-heading">
            Generation Endpoint
          </h2>
          <p className="text-sm text-secondary font-body">
            Main gateway for image generation requests
          </p>
        </div>
      </div>
      
      <div>
        <label
          htmlFor="imageGenerationEndpoint"
          className="block text-sm font-semibold text-primary mb-2 font-body"
        >
          API Endpoint URL
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <Icons.link size={18} className="text-secondary" />
          </div>
          <input
            type="url"
            id={id}
            name={name}
            value={imageGenerationEndpoint || ''}
            onChange={onChange}
            disabled={!isEditing}
            className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed"
            placeholder="https://api.example.com"
          />
        </div>
        <p className="text-xs text-secondary mt-1 font-body">
          The base URL of your image generation service
        </p>
      </div>
    </div>
  );
}
