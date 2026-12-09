import { Icons } from '@/config/icons';
import { ColorTemplate } from '@/lib/types/theme.types';

interface TemplateCardProps {
  template: ColorTemplate;
  onApply: (template: ColorTemplate) => void;
  onEdit: (template: ColorTemplate) => void;
  onDelete: (template: ColorTemplate) => void;
}

export default function TemplateCard({
  template,
  onApply,
  onEdit,
  onDelete,
}: TemplateCardProps) {
  return (
    <div className="bg-background rounded-lg border border-primary/10 p-6 hover:shadow-lg transition-all">
      {/* Template Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-primary font-heading">
          {template.name}
        </h3>
        {template.isDefault && (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-accent text-primary">
            <Icons.check size={14} className="mr-1" />
            Active
          </span>
        )}
      </div>

      {/* Color Swatches */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="space-y-1">
          <div
            className="w-full h-16 rounded-lg border border-primary/10"
            style={{ backgroundColor: template.colors.primary }}
          ></div>
          <p className="text-xs text-secondary text-center">Primary</p>
        </div>
        <div className="space-y-1">
          <div
            className="w-full h-16 rounded-lg border border-primary/10"
            style={{ backgroundColor: template.colors.secondary }}
          ></div>
          <p className="text-xs text-secondary text-center">Secondary</p>
        </div>
        <div className="space-y-1">
          <div
            className="w-full h-16 rounded-lg border border-primary/10"
            style={{ backgroundColor: template.colors.accent }}
          ></div>
          <p className="text-xs text-secondary text-center">Accent</p>
        </div>
        <div className="space-y-1">
          <div
            className="w-full h-16 rounded-lg border border-primary/10"
            style={{ backgroundColor: template.colors.background }}
          ></div>
          <p className="text-xs text-secondary text-center">Background</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {template.isDefault ? (
          <button
            disabled
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-accent text-primary rounded-lg font-semibold text-sm cursor-not-allowed"
          >
            <Icons.check size={16} />
            <span>Active Theme</span>
          </button>
        ) : (
          <button
            onClick={() => onApply(template)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-lg font-semibold hover:bg-accent/20 transition-all text-sm"
          >
            <Icons.check size={16} />
            <span>Apply</span>
          </button>
        )}
        {!template.isDefault && (
          <button
            onClick={() => onEdit(template)}
            className="p-2 text-primary bg-white hover:bg-accent hover:text-primary rounded-md transition-all border border-primary/10"
            title="Edit"
          >
            <Icons.edit size={18} />
          </button>
        )}
        {!template.isDefault && (
          <button
            onClick={() => onDelete(template)}
            className="p-2 text-white bg-secondary hover:bg-secondary/90 rounded-md transition-all"
            title="Delete"
          >
            <Icons.trash size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
