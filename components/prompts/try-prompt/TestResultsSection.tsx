import { Icons } from '@/config/icons';
import { TryPromptResult } from '@/lib/services/image-generation.service';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';

interface TestResultsSectionProps {
  results: TryPromptResult[];
  promptTitle?: string;
  onDownloadAll?: () => void;
  onBackToForm?: () => void;
  isDownloading?: boolean;
  downloadProgress?: { current: number; total: number };
}

export default function TestResultsSection({
  results,
  promptTitle,
  onDownloadAll,
  onBackToForm,
  isDownloading = false,
  downloadProgress = { current: 0, total: 0 },
}: TestResultsSectionProps) {
  if (results.length === 0) {
    return null;
  }

  return (
    <div className="mt-10 border-t border-primary/10 pt-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
            <Icons.zap size={20} className="text-accent" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-primary font-heading">
              Test Results
            </h2>
            <p className="text-sm text-secondary font-body">
              View generated images from all tested AI models
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          {/* Download All Button */}
          {results.some((r) => r.status === 'success') && onDownloadAll && (
            <button
              onClick={onDownloadAll}
              disabled={isDownloading}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {isDownloading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Downloading {downloadProgress.current}/{downloadProgress.total}...</span>
                </>
              ) : (
                <>
                  <Icons.download size={18} />
                  <span>Download All as ZIP</span>
                </>
              )}
            </button>
          )}

          {/* Back to Form Button */}
          {onBackToForm && (
            <button
              onClick={onBackToForm}
              className="flex items-center gap-2 px-6 py-2.5 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all whitespace-nowrap cursor-pointer"
            >
              <Icons.arrowLeft size={18} />
              <span>Back</span>
            </button>
          )}
        </div>
      </div>
      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
        {results.map((result, index) => (
          <ResultCard key={index} result={result} promptTitle={promptTitle} />
        ))}
      </div>
    </div>
  );
}

function ResultCard({ result, promptTitle }: { result: TryPromptResult; promptTitle?: string }) {
  const handleDownloadImage = async () => {
    if (!result.imageUrl) return;

    try {
      // Use proxy API to download image (avoids CORS issues)
      const proxyUrl = `/api/download-image?url=${encodeURIComponent(result.imageUrl)}`;

      // Fetch through proxy
      const response = await fetch(proxyUrl);

      if (!response.ok) {
        throw new Error(`Failed to download image: ${response.statusText}`);
      }

      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Helper function to format date and time
      const getFormattedDateTime = () => {
        const now = new Date();
        const date = now.toISOString().split('T')[0]; // YYYY-MM-DD
        const time = now.toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS
        return { date, time };
      };

      // Helper function to sanitize filename
      const sanitizeFilename = (text: string) => {
        return text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '')
          .substring(0, 50);
      };

      // Generate filename: date_time_promptTitle_provider_model_processingTimeMs.png
      const { date, time } = getFormattedDateTime();
      const sanitizedTitle = promptTitle ? sanitizeFilename(promptTitle) : 'prompt';
      const provider = result.provider.toLowerCase().replace(/\s+/g, '-');
      const model = result.model.toLowerCase().replace(/\s+/g, '-');
      const processingTime = result.processingTime ? `${result.processingTime}ms` : '0ms';
      const filename = `${date}_${time}_${sanitizedTitle}_${provider}_${model}_${processingTime}.png`;
      link.download = filename;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
      alert('Failed to download image. Please try again.');
    }
  };

  return (
    <div className="bg-white rounded-lg border border-primary/10 overflow-hidden hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="p-4 bg-background border-b border-primary/10">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="text-sm font-bold text-primary font-heading">
              {getProviderLabel(result.provider)}
            </h3>
            <p className="text-xs text-secondary font-body mt-1">
              {getModelLabel(result.provider, result.model)}
            </p>
          </div>

          {/* Download Button - Only show for successful results */}
          {result.status === 'success' && result.imageUrl && (
            <button
              onClick={handleDownloadImage}
              className="shrink-0 p-2 bg-accent/10 text-accent rounded-lg hover:bg-accent/20 transition-all border border-accent/20 cursor-pointer"
              title="Download image"
            >
              <Icons.download size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Image/Status */}
      <div className="bg-background relative min-h-[240px] flex items-center justify-center w-full">
        {result.status === 'loading' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
            <p className="text-sm text-secondary font-body">Generating...</p>
          </div>
        )}

        {result.status === 'success' && result.imageUrl && (
          <img
            src={result.imageUrl}
            alt={`Generated by ${result.provider}`}
            className="w-full h-full block"
            onError={(e) => {
              e.currentTarget.src = '';
              e.currentTarget.style.display = 'none';
            }}
          />
        )}

        {result.status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <Icons.alert size={24} className="text-red-600" />
            </div>
            <p className="text-sm text-red-600 font-body text-center">
              {result.error || 'Generation failed'}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-primary/10">
        {result.status === 'success' && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Icons.check size={16} className="text-green-600" />
              <span className="text-xs font-medium text-green-600 font-body">Success</span>
            </div>
            {result.processingTime && (
              <span className="text-xs text-secondary font-body">
                {(result.processingTime / 1000).toFixed(2)}s
              </span>
            )}
          </div>
        )}

        {result.status === 'error' && (
          <div className="flex items-center gap-2">
            <Icons.close size={16} className="text-red-600" />
            <span className="text-xs font-medium text-red-600 font-body">Failed</span>
          </div>
        )}

        {result.status === 'loading' && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
            <span className="text-xs font-medium text-blue-600 font-body">Processing...</span>
          </div>
        )}
      </div>
    </div>
  );
}
