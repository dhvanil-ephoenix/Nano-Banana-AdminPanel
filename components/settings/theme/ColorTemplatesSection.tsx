import { Icons } from '@/config/icons';
import { ColorTemplate } from '@/lib/types/theme.types';
import TemplateCard from './TemplateCard';

interface ColorTemplatesSectionProps {
  templates: ColorTemplate[];
  onAddNew: () => void;
  onApply: (template: ColorTemplate) => void;
  onEdit: (template: ColorTemplate) => void;
  onDelete: (template: ColorTemplate) => void;
}

export default function ColorTemplatesSection({
  templates,
  onAddNew,
  onApply,
  onEdit,
  onDelete,
}: ColorTemplatesSectionProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-primary font-heading">
            Color Templates
          </h2>
          <p className="text-sm text-secondary mt-1">
            Pre-made color schemes you can apply to your theme
          </p>
        </div>
        <button
          onClick={onAddNew}
          className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
        >
          <Icons.plus size={20} />
          <span>Add Template</span>
        </button>
      </div>

      {/* Templates Grid */}
      {templates.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onApply={onApply}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="text-center py-12">
          <Icons.palette size={48} className="text-secondary mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-primary mb-2">No Templates</h3>
          <p className="text-secondary mb-4">
            Create your first color template
          </p>
          <button
            onClick={onAddNew}
            className="px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
          >
            Add Template
          </button>
        </div>
      )}
    </div>
  );
}
