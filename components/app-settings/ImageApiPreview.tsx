'use client';

import { useState } from 'react';
import { Icons } from '@/config/icons';

interface ImageApiPreviewProps {
  imageGenerationEndpoint: string;
  apiPrefix: string;
  apiVersion: string;
  title?: string;
  description?: string;
}

export default function ImageApiPreview({
  imageGenerationEndpoint,
  apiPrefix,
  apiVersion,
  title = "Final API Endpoint Preview",
  description = "The complete concatenated URL used by the application",
}: ImageApiPreviewProps) {
  const [isCopied, setIsCopied] = useState(false);
  const fullUrl = `${(imageGenerationEndpoint || '').replace(/\/+$/, '')}/${(apiPrefix || '').replace(/^\/+|\/+$/g, '')}/${(apiVersion || '').replace(/^\/+|\/+$/g, '')}/`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
          <Icons.zap size={20} className="text-accent" />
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

      <div className="bg-secondary/5 border border-secondary/20 rounded-xl p-4 flex flex-col md:flex-row items-center gap-4">
        <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icons.zap size={20} className="text-secondary" />
        </div>
        
        <div className="flex-1 min-w-0 w-full">
          <code className="block text-sm font-mono text-secondary break-all p-2 bg-background/50 rounded border border-secondary/10">
            {fullUrl}
          </code>
        </div>

        <button
          onClick={handleCopy}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all duration-300 font-semibold text-sm whitespace-nowrap w-full md:w-auto justify-center ${
            isCopied 
              ? 'bg-accent text-white shadow-lg shadow-accent/20' 
              : 'bg-accent text-white hover:bg-accent/90 shadow-lg shadow-accent/20'
          }`}
        >
          {isCopied ? (
            <Icons.check size={18} className="animate-in fade-in zoom-in" />
          ) : (
            <Icons.copy size={18} />
          )}
          {isCopied ? 'Copied!' : 'Copy URL'}
        </button>
      </div>

      <div className="mt-4 flex items-start gap-2 p-3 bg-accent/5 border border-accent/10 rounded-lg">
        <Icons.info size={16} className="text-accent mt-0.5 flex-shrink-0" />
        <p className="text-xs text-secondary font-body italic">
          This URL is automatically constructed by joining the endpoint, prefix, and version. 
          Leading and trailing slashes are automatically handled.
        </p>
      </div>
    </div>
  );
}
