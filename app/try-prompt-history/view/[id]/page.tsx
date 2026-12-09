'use client';

import { useParams } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useTryPromptHistoryDetails } from '@/lib/hooks/useTryPromptHistoryDetails';
import { getProviderLabel, getModelLabel } from '@/lib/constants/models';

export default function ViewTryPromptHistoryPage() {
  const params = useParams();
  const generationId = params.id as string;

  const {
    loading,
    error,
    generation,
    batchResults,
    formatTimestamp,
    handleBack,
  } = useTryPromptHistoryDetails(generationId);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !generation) {
    return (
      <AdminLayout>
        <div className="w-full">
          <Breadcrumbs
            items={[
              { label: 'Try Prompt History', href: '/try-prompt-history' },
              { label: 'View Record' },
            ]}
          />
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
            <div className="flex items-center gap-2">
              <Icons.alert size={20} className="text-secondary" />
              <p className="text-secondary font-body">{error || 'History record not found'}</p>
            </div>
          </div>
          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
          >
            <Icons.arrowLeft size={20} />
            <span>Back to Try Prompt History</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  const sourceHref = generation.promptId
    ? generation.sourceType === 'featured-prompt'
      ? `/featured-prompts/view/${generation.promptId}`
      : `/prompts/view/${generation.promptId}`
    : null;

  return (
    <AdminLayout>
      <div className="w-full space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: 'Try Prompt History', href: '/try-prompt-history' },
            { label: 'View Record' },
          ]}
        />

        {/* Page Header */}
        <div>
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Try Prompt History</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            {generation.promptTitle || 'Try Prompt Test Run'}
          </h1>
          <p className="text-secondary mt-2 font-body">
            Tested {formatTimestamp(generation.createdAt)} by{' '}
            {generation.testedByName || generation.testedByEmail || 'Unknown admin'}
          </p>
        </div>

        {/* Overview Card */}
        <div className="bg-white rounded-lg border border-primary/10 p-8 space-y-6">
          {/* Prompt Text */}
          <div>
            <h2 className="text-sm font-semibold text-secondary font-body mb-2">Prompt Text (as tested)</h2>
            <p className="text-primary font-body bg-background rounded-lg p-4 border border-primary/10 whitespace-pre-wrap">
              {generation.promptText}
            </p>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <InfoItem
              label="Source"
              value={generation.sourceType === 'featured-prompt' ? 'Featured Prompt' : 'Prompt Library'}
              href={sourceHref}
            />
            <InfoItem label="Tested By" value={generation.testedByName || 'Unknown'} sub={generation.testedByEmail} />
            <InfoItem
              label="Input"
              value={
                generation.inputImages && generation.inputImages.length > 0
                  ? `${generation.inputImages.length} image(s) from Album`
                  : generation.hasTemporaryInput
                  ? 'Temporary device upload (not stored)'
                  : 'None'
              }
            />
            <InfoItem label="Models Tested" value={String(batchResults.length)} />
          </div>

          {/* Input Images */}
          {generation.inputImages && generation.inputImages.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-secondary font-body mb-2">Input Images</h2>
              <div className="flex flex-wrap gap-3">
                {generation.inputImages.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Input ${i + 1}`}
                    className="w-24 h-24 rounded-lg object-cover border border-primary/10"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Model Results */}
        <div>
          <h3 className="text-xl font-bold text-primary font-heading mb-4">
            Results by Model
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {batchResults.map((result) => (
              <div
                key={result.id}
                className={`bg-white rounded-lg border overflow-hidden ${
                  result.id === generation.id ? 'border-accent ring-2 ring-accent/20' : 'border-primary/10'
                }`}
              >
                <div className="p-4 bg-background border-b border-primary/10">
                  <h4 className="text-sm font-bold text-primary font-heading">
                    {getProviderLabel(result.provider)}
                  </h4>
                  <p className="text-xs text-secondary font-body mt-1">
                    {getModelLabel(result.provider, result.model)}
                  </p>
                </div>

                <div className="bg-background relative min-h-[200px] flex items-center justify-center w-full">
                  {result.status === 'success' && result.outputImageUrl ? (
                    <img
                      src={result.outputImageUrl}
                      alt={`Generated by ${result.provider}`}
                      className="w-full h-full block"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-3 p-4">
                      <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                        <Icons.alert size={24} className="text-red-600" />
                      </div>
                      <p className="text-sm text-red-600 font-body text-center">
                        {result.errorMessage || 'Generation failed'}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-primary/10 flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      result.status === 'success' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {result.status === 'success' ? <Icons.check size={14} /> : <Icons.x size={14} />}
                    {result.status === 'success' ? 'Success' : 'Failed'}
                  </span>
                  {result.processingTime && (
                    <span className="text-xs text-secondary font-body">
                      {(result.processingTime / 1000).toFixed(2)}s
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

function InfoItem({ label, value, sub, href }: { label: string; value: string; sub?: string; href?: string | null }) {
  return (
    <div className="bg-background rounded-lg p-4 border border-primary/10">
      <p className="text-xs text-secondary font-body mb-1">{label}</p>
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-accent hover:underline font-body">
          {value}
        </a>
      ) : (
        <p className="text-sm font-semibold text-primary font-body">{value}</p>
      )}
      {sub && <p className="text-xs text-secondary font-body mt-0.5">{sub}</p>}
    </div>
  );
}
