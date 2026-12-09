'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import PromptCategoriesFilterSidebar, {
  buildAllFilters,
} from '@/components/visuals/PromptCategoriesFilterSidebar';
import PromptCategoriesFlow from '@/components/visuals/PromptCategoriesFlow';
import { useVisuals } from '@/lib/contexts/VisualsContext';
import { Icons } from '@/config/icons';
import { PromptCategoriesFilterState } from '@/lib/types/visuals.types';

export default function PromptCategoriesVisualizerPage() {
  const { cache, loading, error, refetch } = useVisuals();
  const [filters, setFilters] = useState<PromptCategoriesFilterState>(
    buildAllFilters(null)
  );

  useEffect(() => {
    if (!cache) return;
    setFilters(buildAllFilters(cache));
  }, [cache]);

  return (
    <AdminLayout>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: 'Prompt Categories Relationship' },
        ]}
      />

      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-primary font-heading">
          Prompt Categories Relationship
        </h1>
        <p className="text-secondary font-body text-sm mt-1">
          Interactive hierarchy of Categories → Subcategories → Prompts
        </p>
      </div>

      {/* Error State */}
      {error && !loading && (
        <div className="flex flex-col items-center justify-center h-64 gap-4 bg-white rounded-xl border border-red-200 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
            <Icons.alert size={24} className="text-red-500" />
          </div>
          <div className="text-center">
            <p className="text-primary font-heading font-bold text-base">
              Failed to Load Data
            </p>
            <p className="text-secondary font-body text-sm mt-1">{error}</p>
          </div>
          <button
            onClick={refetch}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent text-primary rounded-lg font-body font-semibold text-sm hover:bg-accent/90 transition-all duration-200"
          >
            <Icons.refresh size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Loading State — full-height skeleton */}
      {loading && !error && (
        <div className="flex flex-col items-center justify-center h-[calc(100vh-280px)] gap-4">
          <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
            <Icons.refresh size={24} className="text-accent animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-primary font-heading font-semibold text-base">
              Building Hierarchy
            </p>
            <p className="text-secondary font-body text-sm mt-1">
              Fetching categories, subcategories and prompts…
            </p>
          </div>
        </div>
      )}

      {/* Main Canvas — full viewport height minus header/breadcrumb */}
      {!error && (
        <div
          className="flex w-full flex-col gap-4 lg:flex-row"
          style={{ height: 'calc(100vh - 272px)' }}
        >
          <PromptCategoriesFilterSidebar
            cache={cache}
            filters={filters}
            onFiltersChange={setFilters}
          />
          <div className="min-h-0 flex-1">
            <PromptCategoriesFlow
              filters={filters}
              onFiltersChange={setFilters}
            />
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
