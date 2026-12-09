import React from 'react';
import { Icons } from '@/config/icons';
import { ParameterOption, DataType } from '@/lib/types/featured-prompt.types';
import TypedInput from './TypedInput';

interface OptionEditorProps {
  options: ParameterOption[];
  paramType: 'collection' | 'dropdown';
  targets: string[];
  matchType?: DataType;
  targetTypes?: Record<string, DataType>;
  onChange: (options: ParameterOption[]) => void;
}

export default function OptionEditor({ options, paramType, targets, matchType = 'string', targetTypes = {}, onChange }: OptionEditorProps) {
  const addOption = () => {
    const emptyInject: Record<string, string> = {};
    targets.forEach(t => { emptyInject[t] = ''; });
    const newOpt: ParameterOption =
      paramType === 'collection'
        ? { matchValue: '', injectFields: emptyInject }
        : { value: '', label: '', injectFields: emptyInject };
    onChange([...options, newOpt]);
  };

  const removeOption = (idx: number) => onChange(options.filter((_, i) => i !== idx));

  const updateOption = (idx: number, key: string, val: string) => {
    const next = [...options];
    next[idx] = { ...next[idx], [key]: val };
    onChange(next);
  };

  const updateInject = (optIdx: number, field: string, val: string) => {
    const next = [...options];
    next[optIdx] = { ...next[optIdx], injectFields: { ...next[optIdx].injectFields, [field]: val } };
    onChange(next);
  };

  if (targets.length === 0) {
    return (
      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700">
        ⚠ No {`{{variables}}`} detected in the prompt text yet. Please add variables to your prompt first.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {options.map((opt, idx) => (
        <div key={idx} className="border border-primary/10 rounded-lg p-4 bg-white relative group">
          {/* Remove button */}
          <button
            type="button"
            onClick={() => removeOption(idx)}
            className="absolute top-3 right-3 p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
          >
            <Icons.trash size={13} />
          </button>

          <div className="flex items-center gap-2 mb-3">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-accent/20 text-accent text-xs font-bold shrink-0">{idx + 1}</span>
            <span className="text-xs font-semibold text-primary">
              {paramType === 'collection' ? `Match Rule ${idx + 1}` : `Option ${idx + 1}`}
            </span>
          </div>

          {/* Key identifier row */}
          {paramType === 'collection' ? (
            <div className="mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 mb-2">
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2 font-body">
                    Display Label
                  </label>
                  <input
                    type="text"
                    value={opt.label || ''}
                    onChange={e => updateOption(idx, 'label', e.target.value)}
                    placeholder="e.g. US Standard 51x51mm"
                    className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-primary mb-2 font-body">
                    Match Value <span className="text-secondary">*</span>
                  </label>
                  <TypedInput
                    type={matchType}
                    value={opt.matchValue}
                    onChange={val => updateOption(idx, 'matchValue', val)}
                    placeholder="e.g. US, IN, CEO..."
                    className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>
              <p className="text-xs text-secondary/70">
                If user profile field equals Match Value → inject fields. If fallback is Dropdown, Display Label is shown to the user.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">Internal Value <span className="text-secondary">*</span></label>
                <input
                  type="text"
                  value={opt.value || ''}
                  onChange={e => updateOption(idx, 'value', e.target.value)}
                  placeholder="e.g. diwali"
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-primary mb-2 font-body">Display Label <span className="text-secondary">*</span></label>
                <input
                  type="text"
                  value={opt.label || ''}
                  onChange={e => updateOption(idx, 'label', e.target.value)}
                  placeholder="e.g. Diwali"
                  className="w-full px-4 py-3 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>
          )}

          {/* Inject fields */}
          <div>
            <label className="block text-sm font-semibold text-primary mb-3 font-body">Inject Fields</label>
            <div className="grid grid-cols-1 sm:grid-cols-1 gap-3">
              {targets.map(target => (
                <div key={target} className="border border-primary/10 rounded-lg p-4 bg-white relative group">
                  <label className="block text-xs text-secondary/70 my-1.5 font-mono">{`{{${target}}}`}</label>
                  <TypedInput
                    type={targetTypes[target] || 'string'}
                    value={opt.injectFields?.[target]}
                    onChange={val => updateInject(idx, target, val)}
                    placeholder={`Value for ${target}...`}
                    className="w-full px-4 py-2 border border-primary/10 rounded-lg text-sm font-body text-primary bg-background transition-all duration-200 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addOption}
        className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-primary bg-white hover:bg-primary/5 rounded-lg border border-dashed border-primary/20 transition-colors w-full justify-center mt-2"
      >
        <Icons.plus size={16} />
        Add {paramType === 'collection' ? 'Match Rule' : 'Option'}
      </button>
    </div>
  );
}
