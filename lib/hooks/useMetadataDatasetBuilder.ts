import { useState, useRef, useCallback, useEffect } from 'react';
import { PromptParameter, PromptMetadataV2, CustomField } from '@/lib/types/featured-prompt.types';

function buildV2Json(parameters: PromptParameter[]): string {
  const schema: PromptMetadataV2 = { data: parameters };
  return JSON.stringify(schema, null, 2);
}

interface UseMetadataDatasetBuilderProps {
  customFields: CustomField[];
  initialMetadata: string;
  onGenerate: (jsonString: string) => void;
}

export function useMetadataDatasetBuilder({
  customFields,
  initialMetadata,
  onGenerate,
}: UseMetadataDatasetBuilderProps) {
  const [parameters, setParameters] = useState<PromptParameter[]>([]);
  const parametersRef = useRef<PromptParameter[]>([]);
  const isInternalChangeRef = useRef(false);
  const echoTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isInternalChangeRef.current) return; // Block incoming echo updates while typing/adding
    
    let loadedParams: PromptParameter[] | null = null;
    
    if (initialMetadata) {
      try {
        const parsed = JSON.parse(initialMetadata);
        if (parsed && Array.isArray(parsed.data)) {
          // Only load if it's explicitly V2 (contains valid type) or empty
          const isV2 = parsed.data.length === 0 || !!parsed.data[0]?.type;
          if (isV2) {
            loadedParams = parsed.data.slice(0, 1); // Enforce exactly 1 parameter max
          }
        }
      } catch { /* ignore */ }
    }

    // If empty or invalid, generate exactly 1 default parameter
    if (!loadedParams || loadedParams.length === 0) {
      loadedParams = [{
        type: 'dropdown',
        label: '',
        targets: customFields.map(f => f.name),
        options: [
          { value: '', label: '', injectFields: {} }
        ],
      }];
      parametersRef.current = loadedParams;
      setParameters(loadedParams);
      emitJson(loadedParams);
    } else {
      parametersRef.current = loadedParams;
      setParameters(loadedParams);
    }
  }, [initialMetadata]);

  const emitJson = useCallback((params: PromptParameter[]) => {
    isInternalChangeRef.current = true;
    
    // Defer the state update to avoid React Fiber commit phase crashes
    setTimeout(() => {
      onGenerate(buildV2Json(params));
    }, 0);

    if (echoTimeoutRef.current) clearTimeout(echoTimeoutRef.current);
    echoTimeoutRef.current = setTimeout(() => {
      isInternalChangeRef.current = false;
    }, 1000); // 1 second lock to prevent Monaco echo
  }, [onGenerate]);

  const handleLiveChange = useCallback((draft: PromptParameter, index: number) => {
    if (index >= 0 && index < parametersRef.current.length) {
      const next = parametersRef.current.map((p, i) => i === index ? draft : p);
      parametersRef.current = next;
      setParameters(next);
      emitJson(next);
    }
  }, [emitJson]);

  const handleDelete = useCallback((index: number) => {
    const next = parametersRef.current.filter((_, i) => i !== index);
    parametersRef.current = next;
    setParameters(next);
    emitJson(next);
  }, [emitJson]);

  const handleAddNew = useCallback(() => {
    const newParam: PromptParameter = {
      type: 'dropdown',
      label: '',
      targets: customFields.map(f => f.name),
      options: [
        { value: '', label: '', matchValue: '', injectFields: {} }
      ],
    };
    const next = [...parametersRef.current, newParam];
    parametersRef.current = next;
    setParameters(next);
    emitJson(next);
  }, [customFields, emitJson]);

  return {
    parameters,
    handleLiveChange,
    handleDelete,
    handleAddNew,
  };
}
