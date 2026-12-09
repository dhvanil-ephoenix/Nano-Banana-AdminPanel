import React, { useState, useEffect, useRef } from 'react';
import { Icons } from '@/config/icons';
import { CustomField, PromptParameter, ParameterType, DataType, COLLECTION_REGISTRY } from '@/lib/types/featured-prompt.types';
import TypeSelector from './TypeSelector';
import OptionEditor from './OptionEditor';

interface InlineParameterFormProps {
  param: PromptParameter;
  customFields: CustomField[];
  onDelete?: () => void;
  /** Called on every field change so the Monaco editor can update live */
  onChange?: (draft: PromptParameter) => void;
}

export default function InlineParameterForm({ param, customFields, onDelete, onChange }: InlineParameterFormProps) {
  const [draft, setDraft] = useState<PromptParameter>({
    ...param,
    options: param.options ? [...param.options] : [],
  });

  // Type Cache to persist configuration when switching types
  const typeCache = useRef<Record<ParameterType, Partial<PromptParameter>>>({
    collection: draft.type === 'collection' ? { ...draft } : {},
    dropdown: draft.type === 'dropdown' ? { ...draft } : {},
    manual: draft.type === 'manual' ? { ...draft } : {},
  });

  // Sync draft when external param changes (e.g. from Monaco Editor)
  useEffect(() => {
    setDraft({
      ...param,
      options: param.options ? [...param.options] : [],
    });
  }, [param]);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Unified dispatcher for all local changes
  const dispatchChange = (newDraft: PromptParameter) => {
    setDraft(newDraft);
    onChangeRef.current?.(newDraft);
  };

  const update = <K extends keyof PromptParameter>(key: K, val: PromptParameter[K]) => {
    dispatchChange({ ...draft, [key]: val });
  };

  const handleTypeChange = (type: ParameterType) => {
    // 1. Save the current draft into the cache for its type
    typeCache.current[draft.type] = { ...draft };

    // 2. Retrieve cached state for the new type
    const cachedState = typeCache.current[type];

    // 3. Construct the new state, merging globals (label, targetTypes, targets) with type-specifics
    const newDraft: PromptParameter = {
      ...draft, 
      type,
      
      // Type-specific fields from cache or default (undefined cleans them from JSON)
      collection: type === 'collection' ? (cachedState.collection || '') : undefined,
      profileKey: type === 'collection' ? (cachedState.profileKey || '') : undefined,
      fallback: type === 'collection' ? (cachedState.fallback || 'dropdown') : undefined,
      matchType: type === 'collection' ? (cachedState.matchType || 'string') : undefined,
      placeholders: type === 'manual' ? (cachedState.placeholders || {}) : undefined,
    };

    // 4. Options handling
    if (type === 'manual') {
      newDraft.options = undefined;
    } else if (type === 'dropdown') {
      newDraft.options = (cachedState.options && cachedState.options.length > 0)
        ? cachedState.options
        : [{ value: '', label: '', injectFields: {} }];
    } else if (type === 'collection') {
      newDraft.options = (cachedState.options && cachedState.options.length > 0)
        ? cachedState.options
        : [{ matchValue: '', label: '', injectFields: {} }];
    }

    dispatchChange(newDraft);
  };

  const availableVars = customFields.map(f => f.name);

  const DATA_TYPES: { value: DataType; label: string }[] = [
    { value: 'string', label: 'Text (String)' },
    { value: 'number', label: 'Number' },
    { value: 'boolean', label: 'True/False (Boolean)' },
    { value: 'array', label: 'List (Array of text)' },
    { value: 'color', label: 'Color Code (Hex)' },
  ];

  return (
    <div className="border border-accent/30 rounded-xl overflow-hidden">
      {/* Form header */}
      <div className="px-6 py-4 bg-white border-primary/5">
        <span className="text-md font-bold text-primary">
          {draft.label || 'New Parameter'}
        </span>
      </div>

      {/* Form body */}
      <div className="p-6 space-y-6 rounded-t-xl bg-accent/5">

        {/* Type selector */}
        <div>
          <label className="block text-sm font-semibold text-primary mb-2 font-body">Parameter Type <span className="text-secondary">*</span></label>
          <TypeSelector value={draft.type} onChange={handleTypeChange} />
        </div>

        {/* Label */}
        <div>
          <label className="block text-sm font-semibold text-primary mb-2 font-body">
            {draft.type === 'collection' ? 'Label (admin reference only)' : 'Label (shown to user on mobile)'}
            <span className="text-secondary"> *</span>
          </label>
          <input
            type="text"
            value={draft.label}
            onChange={e => update('label', e.target.value)}
            placeholder={
              draft.type === 'collection'
                ? 'e.g. Country Settings'
                : draft.type === 'dropdown'
                  ? 'e.g. Select Festival'
                  : 'e.g. Enter Event Date'
            }
            className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>

        {/* COLLECTION: Collection selector → Field selector → Fallback */}
        {draft.type === 'collection' && (() => {
          const selectedCollection = COLLECTION_REGISTRY.find(c => c.value === draft.collection);
          const availableFields = selectedCollection?.fields || [];
          return (
            <div className="space-y-4">
              {/* Step 1: Select Collection */}
              <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">
                  Collection <span className="text-secondary">*</span>
                </label>
                <select
                  value={draft.collection || ''}
                  onChange={e => {
                    // Reset profileKey when collection changes
                    setDraft(prev => ({ ...prev, collection: e.target.value, profileKey: undefined }));
                  }}
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  <option value="">-- Select Firestore collection --</option>
                  {COLLECTION_REGISTRY.map(c => (
                    <option key={c.value} value={c.value}>{c.label} ({c.value})</option>
                  ))}
                </select>
                <p className="text-xs text-secondary/70 mt-2">Which Firestore collection should the mobile app read the match field from?</p>
              </div>

              {/* Step 2: Select Field from that collection */}
              <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">
                  Match Field <span className="text-secondary">*</span>
                  {!draft.collection && <span className="font-normal text-secondary/50 ml-1">(select a collection first)</span>}
                </label>
                <select
                  value={draft.profileKey || ''}
                  onChange={e => update('profileKey', e.target.value)}
                  disabled={!draft.collection || availableFields.length === 0}
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">-- Select field to match against --</option>
                  {availableFields.map(f => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
                <p className="text-xs text-secondary/70 mt-2">The app reads this field from the user&apos;s document and matches it against the rules below.</p>
              </div>

              {/* Step 3: Fallback */}
              <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">Fallback if no match found</label>
                <select
                  value={draft.fallback || 'dropdown'}
                  onChange={e => update('fallback', e.target.value as any)}
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                >
                  <option value="dropdown">Show as Dropdown (user picks)</option>
                  <option value="manual">Show as Text Box (user types)</option>
                </select>
              </div>
            </div>
          );
        })()}

        {/* MANUAL: Placeholders */}
        {draft.type === 'manual' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-primary mb-3 font-body">Placeholders</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableVars.map(v => (
                  <div key={v}>
                    <label className="block text-xs text-secondary/70 mb-1.5 font-mono">{`{{${v}}}`}</label>
                    <input
                      type="text"
                      value={draft.placeholders?.[v] || ''}
                      onChange={e => {
                        const newPlaceholders = { ...(draft.placeholders || {}), [v]: e.target.value };
                        update('placeholders', newPlaceholders);
                      }}
                      placeholder={`Placeholder for ${v}...`}
                      className="w-full px-4 py-2 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Options / Match Rules (collection + dropdown) */}
        {(draft.type === 'collection' || draft.type === 'dropdown') && (
          <div className="space-y-6">
            {/* Data Types Configuration */}
            <div className="bg-white p-4 rounded-xl border border-primary/10">
              <h4 className="text-sm font-semibold text-primary mb-3">Data Types Configuration</h4>
              <p className="text-xs text-secondary/70 mb-4">Define the schema type for each field to ensure valid JSON data.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {draft.type === 'collection' && (
                  <div className="p-3 bg-accent/5 rounded-lg border border-accent/10">
                    <label className="block text-xs font-semibold text-primary mb-1.5">Match Value Type</label>
                    <select
                      value={draft.matchType || 'string'}
                      onChange={e => update('matchType', e.target.value as DataType)}
                      className="w-full px-3 py-2 text-xs border border-primary/10 rounded-md bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                    >
                      {DATA_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                )}

                {availableVars.map(v => (
                  <div key={v} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <label className="block text-xs font-semibold text-primary mb-1.5 font-mono">{`{{${v}}}`}</label>
                    <select
                      value={draft.targetTypes?.[v] || 'string'}
                      onChange={e => {
                        const newTypes = { ...(draft.targetTypes || {}), [v]: e.target.value as DataType };
                        update('targetTypes', newTypes);
                      }}
                      className="w-full px-3 py-2 text-xs border border-primary/10 rounded-md bg-white focus:border-accent focus:ring-1 focus:ring-accent outline-none"
                    >
                      {DATA_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-primary mb-3 font-body">
                {draft.type === 'collection' ? 'Match Rules' : 'Options'}
              </label>
              <OptionEditor
                options={draft.options || []}
                paramType={draft.type}
                targets={availableVars}
                matchType={draft.matchType}
                targetTypes={draft.targetTypes}
                onChange={opts => update('options', opts)}
              />
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-start ">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="px-4 py-2 text-sm font-semibold text-red-600 hover:border-red-300 cursor-pointer rounded-lg border border-red-200 w-full transition-colors"
            >
              Delete Parameter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
