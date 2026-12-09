import React, { useRef, useEffect } from 'react';

interface PromptHighlightTextareaProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  required?: boolean;
  placeholder?: string;
  rows?: number;
  optional?: boolean;
}

export default function PromptHighlightTextarea({
  id,
  name,
  label,
  value,
  onChange,
  required = false,
  placeholder = '',
  rows = 4,
  optional = false,
}: PromptHighlightTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (textareaRef.current && backdropRef.current) {
      backdropRef.current.scrollTop = textareaRef.current.scrollTop;
      backdropRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Sync scroll on mount just in case
  useEffect(() => {
    handleScroll();
  }, [value]);

  const renderHighlightedText = (text: string) => {
    if (!text) {
      return <span className="text-secondary/50">{placeholder}</span>;
    }

    const regex = /(\{\{[^}]+\}\})/g;
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        return (
          <span key={index} className="bg-accent/20 text-accent rounded">
            {part}
          </span>
        );
      }
      return <span key={index} className="text-primary">{part}</span>;
    });
  };

  // Exact shared typography and layout classes for perfect alignment
  const sharedClasses = "w-full px-4 py-3 text-sm font-body leading-relaxed whitespace-pre-wrap break-words overflow-y-auto m-0 border-0 outline-none bg-transparent";

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-primary mb-2 font-body"
      >
        {label}{' '}
        {required && <span className="text-secondary">*</span>}
        {optional && <span className="text-secondary/50">(Optional)</span>}
      </label>
      
      {/* Wrapper takes the border and focus styles */}
      <div className="relative w-full rounded-lg border border-primary/10 bg-background transition-all duration-200 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
        
        {/* Backdrop for highlights */}
        <div
          ref={backdropRef}
          className={`absolute inset-0 pointer-events-none z-0 ${sharedClasses}`}
          aria-hidden="true"
        >
          {/* We add a zero-width space or a newline at the end to ensure the backdrop height perfectly matches when the user types a newline at the end */}
          {renderHighlightedText(value)}
          {value.endsWith('\n') && <br />}
        </div>
        
        {/* Actual invisible-text textarea */}
        <textarea
          id={id}
          ref={textareaRef}
          name={name}
          value={value}
          onChange={onChange}
          onScroll={handleScroll}
          required={required}
          rows={rows}
          // Make text transparent, but keep the caret visible. resize-y allows stretching the wrapper
          className={`relative block text-transparent caret-primary z-10 resize-y min-h-[100px] ${sharedClasses}`}
          style={{ WebkitTextFillColor: 'transparent' }}
          placeholder=""
          spellCheck="false"
        />
      </div>
    </div>
  );
}
