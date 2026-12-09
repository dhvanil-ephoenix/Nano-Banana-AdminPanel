import React from 'react';
import { Icons } from '@/config/icons';
import { CustomField, PromptMetadataV2 } from '@/lib/types/featured-prompt.types';

interface MetadataJsonValidatorProps {
  metadata: string;
  customFields: CustomField[];
  onValidationChange?: (isValid: boolean) => void;
}

export default function MetadataJsonValidator({ metadata, customFields, onValidationChange }: MetadataJsonValidatorProps) {
  const errors: string[] = [];
  const warnings: string[] = [];
  let parsed: any = null;
  let isV2 = false;

  const isEmpty = !metadata || metadata.trim() === '';

  // 1. Parse JSON syntax
  if (!isEmpty) {
    try {
      parsed = JSON.parse(metadata);
    } catch (err: any) {
      errors.push(`Syntax Error: ${err.message}`);
    }
  }

  if (parsed !== null) {
    isV2 = Array.isArray(parsed.data) && (parsed.data.length === 0 || !!parsed.data[0]?.type);

    // ─── V2 Validation ───────────────────────────────────────────────────────
    if (isV2) {
      if (!Array.isArray(parsed.data)) {
        errors.push("Structure Error: schema must have a 'data' array.");
      } else {
        const allPromptVars = new Set(customFields.map(f => f.name));
        const coveredVars = new Set<string>();

        parsed.data.forEach((param: any, idx: number) => {
          const label = param.label || `Parameter ${idx + 1}`;
          const validTypes = ['collection', 'dropdown', 'manual'];

          if (!validTypes.includes(param.type)) {
            errors.push(`[${label}]: Invalid type '${param.type}'. Must be collection, dropdown, or manual.`);
            return;
          }


          if (!param.label || !param.label.trim()) {
            warnings.push(`Parameter ${idx + 1}: Missing 'label'. Consider adding one for clarity.`);
          }

          if (param.type === 'collection') {
            if (!param.profileKey) {
              errors.push(`[${label}]: Collection parameter must have a 'profileKey'.`);
            }
            if (!param.targets || param.targets.length === 0) {
              errors.push(`[${label}]: Collection parameter must specify at least one 'targets' variable.`);
            } else {
              param.targets.forEach((t: string) => {
                if (!allPromptVars.has(t)) {
                  errors.push(`[${label}]: Target '{{${t}}}' does not exist in the prompt text.`);
                } else {
                  coveredVars.add(t);
                }
              });
            }
            if (!param.options || param.options.length === 0) {
              warnings.push(`[${label}]: Collection parameter has no match rules. No data will be injected.`);
            } else {
              param.options.forEach((opt: any, oIdx: number) => {
                const mv = opt.matchValue;
                const isEmptyMatch = mv === undefined || mv === null || mv === '' || 
                                     (typeof mv === 'string' && !mv.trim()) || 
                                     (Array.isArray(mv) && mv.length === 0);
                if (isEmptyMatch) {
                  errors.push(`[${label}] Rule ${oIdx + 1}: Missing 'matchValue'.`);
                }
                if (!opt.injectFields || typeof opt.injectFields !== 'object') {
                  errors.push(`[${label}] Rule ${oIdx + 1}: Missing 'injectFields' object.`);
                }
              });
            }
          }

          if (param.type === 'dropdown') {
            if (!param.targets || param.targets.length === 0) {
              errors.push(`[${label}]: Dropdown parameter must specify at least one 'targets' variable.`);
            } else {
              param.targets.forEach((t: string) => {
                if (!allPromptVars.has(t)) {
                  errors.push(`[${label}]: Target '{{${t}}}' does not exist in the prompt text.`);
                } else {
                  coveredVars.add(t);
                }
              });
            }
            if (!param.options || param.options.length < 1) {
              errors.push(`[${label}]: Dropdown parameter must have at least one option.`);
            } else {
              param.options.forEach((opt: any, oIdx: number) => {
                if (!opt.value || !opt.value.trim()) {
                  errors.push(`[${label}] Option ${oIdx + 1}: Missing 'value'.`);
                }
                if (!opt.label || !opt.label.trim()) {
                  warnings.push(`[${label}] Option ${oIdx + 1}: Missing 'label'. User will see a blank option.`);
                }
                if (!opt.injectFields || typeof opt.injectFields !== 'object') {
                  errors.push(`[${label}] Option ${oIdx + 1}: Missing 'injectFields' object.`);
                }
              });
            }
          }

          if (param.type === 'manual') {
            if (!param.targets || param.targets.length === 0) {
              errors.push(`[${label}]: Manual parameter must specify at least one 'targets' variable.`);
            } else {
              param.targets.forEach((t: string) => {
                if (!allPromptVars.has(t)) {
                  errors.push(`[${label}]: Target '{{${t}}}' does not exist in the prompt text.`);
                } else {
                  coveredVars.add(t);
                }
              });
            }
          }
        });

        // Warn about uncovered variables
        allPromptVars.forEach(v => {
          if (!coveredVars.has(v)) {
            warnings.push(`{{${v}}} is not covered by any parameter. It will be left unresolved.`);
          }
        });
      }
    }

    // ─── V1 Validation (Legacy) ───────────────────────────────────────────────
    else {
      if (!parsed.data || !Array.isArray(parsed.data)) {
        errors.push("Structure Error: v1 schema must contain a 'data' array property (e.g., { \"data\": [ ... ] }).");
      } else {
        const allowedKeys = new Set(customFields.map(f => f.name));
        const extraKeys = new Set<string>();
        const missingKeysMap = new Map<string, number[]>();

        parsed.data.forEach((item: any, index: number) => {
          if (typeof item === 'object' && item !== null) {
            const itemKeys = new Set(Object.keys(item));
            itemKeys.forEach(key => { if (!allowedKeys.has(key)) extraKeys.add(key); });
            allowedKeys.forEach(key => {
              if (!itemKeys.has(key)) {
                if (!missingKeysMap.has(key)) missingKeysMap.set(key, []);
                missingKeysMap.get(key)!.push(index + 1);
              }
            });
          } else {
            errors.push(`Type Error: Item at row ${index + 1} must be an object.`);
          }
        });

        if (extraKeys.size > 0) {
          errors.push(`Invalid Extra Fields: Found fields in JSON that don't match your {{variables}} → ${Array.from(extraKeys).join(', ')}`);
        }
        missingKeysMap.forEach((rows, key) => {
          errors.push(`Missing Required Field: '${key}' is missing from row(s): ${rows.join(', ')}`);
        });
      }
    }
  }

  const isValid = isEmpty || errors.length === 0;

  React.useEffect(() => {
    if (onValidationChange) {
      const timer = setTimeout(() => onValidationChange(isValid), 0);
      return () => clearTimeout(timer);
    }
  }, [isValid, onValidationChange]);

  if (isEmpty) {
    return null;
  }

  if (isValid && warnings.length === 0) {
    return (
      <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 border border-green-200 px-3 py-2 rounded-md">
        <Icons.check size={14} />
        <span>Valid JSON {isV2 ? 'Dynamic Parameter Schema' : 'Legacy Preset Schema (v1)'}</span>
      </div>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      {errors.length > 0 && (
        <div className="flex flex-col gap-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-md">
          <div className="flex items-center gap-1.5 mb-1 font-bold">
            <Icons.alert size={14} />
            <span>Validation Errors:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 ml-1 text-red-600/90">
            {errors.map((error, idx) => <li key={idx}>{error}</li>)}
          </ul>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="flex flex-col gap-1.5 text-xs font-medium text-yellow-700 bg-yellow-50 border border-yellow-200 px-3 py-2 rounded-md">
          <div className="flex items-center gap-1.5 mb-1 font-bold">
            <Icons.alert size={14} />
            <span>Warnings:</span>
          </div>
          <ul className="list-disc list-inside space-y-1 ml-1 text-yellow-700/90">
            {warnings.map((w, idx) => <li key={idx}>{w}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
