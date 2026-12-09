import React from 'react';
import Editor from '@monaco-editor/react';

interface MonacoJsonEditorProps {
  value: string;
  onChange?: (value: string) => void;
  label?: string;
  readOnly?: boolean;
}

export default function MonacoJsonEditor({ value, onChange, label, readOnly = false }: MonacoJsonEditorProps) {
  const handleEditorChange = (value: string | undefined) => {
    if (onChange) {
      onChange(value || '');
    }
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-primary mb-2 font-body">
          {label}
        </label>
      )}
      <div className="border border-primary/10 rounded-lg overflow-hidden">
        <Editor
          height="620px"
          defaultLanguage="json"
          theme="light"
          value={value}
          onChange={handleEditorChange}
          options={{
            minimap: { enabled: false },
            formatOnPaste: true,
            formatOnType: true,
            scrollBeyondLastLine: false,
            fontSize: 13,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
            padding: { top: 16, bottom: 16 },
            tabSize: 2,
            wordWrap: 'on',
            readOnly: readOnly,
          }}
        />
      </div>
    </div>
  );
}
