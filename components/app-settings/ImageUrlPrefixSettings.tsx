'use client';

import { Icons } from '@/config/icons';

interface ImageUrlPrefixSettingsProps {
  id?: string;
  name?: string;
  imageUrlPrefix: string;
  isEditing: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  title?: string;
  description?: string;
}

export default function ImageUrlPrefixSettings({
  id = "imageUrlPrefix",
  name = "imageUrlPrefix",
  imageUrlPrefix,
  isEditing,
  onChange,
  title = "Image URL Prefix",
  description = "CDN prefix for served images"
}: ImageUrlPrefixSettingsProps) {
  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Icons.image size={20} className="text-accent" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-primary font-heading">
            {title}
          </h2>
          <p className="text-sm text-secondary font-body">
            {description}
          </p>
        </div>
      </div>
      
      <div>
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-primary mb-2 font-body"
        >
          CloudFront / CDN URL
        </label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <Icons.globe size={18} className="text-secondary" />
          </div>
          <input
            type="url"
            id={id}
            name={name}
            value={imageUrlPrefix || ''}
            onChange={onChange}
            disabled={!isEditing}
            className="w-full pl-10 pr-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-white transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60 disabled:cursor-not-allowed"
            placeholder="https://xxxxxxxxxx.cloudfront.net"
          />
        </div>
        <p className="text-xs text-secondary mt-1 font-body">
          Base URL for accessing generated images via CDN
        </p>
      </div>
    </div>
  );
}
