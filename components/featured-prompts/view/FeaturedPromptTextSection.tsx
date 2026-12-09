import { FeaturedPrompt } from '@/lib/types/featured-prompt.types';

interface FeaturedPromptTextSectionProps {
  prompt: FeaturedPrompt;
}

export default function FeaturedPromptTextSection({ prompt }: FeaturedPromptTextSectionProps) {
  const renderHighlightedText = (text: string) => {
    if (!text) return null;
    const regex = /(\{\{[^}]+\}\})/g;
    const parts = text.split(regex);
    return parts.map((part, index) => {
      if (regex.test(part)) {
        return (
          <span key={index} className="bg-accent/20 text-accent rounded">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  return (
    <div className="mt-6">
      <h3 className="text-xl font-bold text-primary font-heading mb-4">
        Full Prompt Text
      </h3>
      <div className="bg-background rounded-lg p-6 border border-primary/10">
        <p className="text-base text-primary font-body leading-relaxed whitespace-pre-wrap">
          {renderHighlightedText(prompt.prompt)}
        </p>
      </div>

      {/* Dynamic Custom Fields */}
      {prompt.customFields && prompt.customFields.length > 0 && (
        <div className="my-6">
          <h3 className="text-lg font-bold text-primary font-heading mb-3">
            Dynamic Custom Fields Defaults
          </h3>
          <div className="bg-accent/5 rounded-lg p-4 border border-accent/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {prompt.customFields.map((field) => (
                <div key={field.name} className="flex flex-col gap-1 p-3 bg-white rounded border border-primary/10">
                  <span className="font-mono text-xs text-secondary">{'{{'}{field.name}{'}}'}</span>
                  <span className="text-sm text-primary font-medium">{field.defaultValue || <span className="text-primary/40 italic">No default value</span>}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
