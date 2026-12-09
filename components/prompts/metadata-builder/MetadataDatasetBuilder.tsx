import React from 'react';
import { Icons } from '@/config/icons';
import { CustomField } from '@/lib/types/featured-prompt.types';
import { useMetadataDatasetBuilder } from '@/lib/hooks/useMetadataDatasetBuilder';
import InlineParameterForm from './InlineParameterForm';

interface MetadataDatasetBuilderProps {
  customFields: CustomField[];
  initialMetadata: string;
  onGenerate: (jsonString: string) => void;
}

export default function MetadataDatasetBuilder({
  customFields,
  initialMetadata,
  onGenerate,
}: MetadataDatasetBuilderProps) {
  const { parameters, handleLiveChange } = useMetadataDatasetBuilder({
    customFields,
    initialMetadata,
    onGenerate,
  });



  return (
    <div className="mb-6">
      {/* Section header */}
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-semibold text-primary font-body">
          Dynamic Parameter Builder
        </label>
      </div>

      <div className="rounded-xl space-y-4">
        {/* Description */}
        <p className="border border-accent/5 rounded-xl p-5 bg-accent/5 text-sm text-secondary font-body px-5">
          Configure how each{' '}
          <code className="bg-white px-1.5 py-0.5 rounded border border-primary/10 text-xs font-mono">{`{{variable}}`}</code>
          {' '}gets its value at runtime.{' '}
          <span className="text-xs font-medium text-accent">Schema v2</span>
        </p>

        {(!customFields || customFields.length === 0) ? (
          <div className="text-center py-12 bg-white border border-primary/5 rounded-xl">
            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center mx-auto mb-4 border border-yellow-100">
              <Icons.alert size={24} className="text-yellow-600" />
            </div>
            <h3 className="text-sm font-semibold text-primary mb-1">No Variables Detected</h3>
            <p className="text-xs text-secondary font-body max-w-sm mx-auto leading-relaxed">
              To build a dynamic dataset, first type a variable like <code className="bg-gray-100 px-1 py-0.5 rounded font-mono text-primary">{`{{country}}`}</code> in the Prompt field above.
            </p>
          </div>
        ) : (
          <>
            {/* Inline parameter forms */}
            {parameters.length > 0 && (
              <div className="space-y-4">
                {parameters.map((param, index) => (
                  <InlineParameterForm
                    key={index}
                    param={param}
                    customFields={customFields}
                    onChange={(draft) => handleLiveChange(draft, index)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
