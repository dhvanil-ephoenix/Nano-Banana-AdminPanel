import { Icons } from '@/config/icons';
import { FieldChange } from '@/lib/types/app-settings-activity.types';
import ModelChangeDisplay from './ModelChangeDisplay';
import FallbackSequenceDisplay from './FallbackSequenceDisplay';
import DefaultChangeDisplay from './DefaultChangeDisplay';

interface ChangeItemProps {
  change: FieldChange;
  isBannerChange: (field: string) => boolean;
  isFallbackSequenceChange: (field: string) => boolean;
  isModelChange: (field: string) => boolean;
  renderBannerComparison: () => React.ReactNode;
}

export default function ChangeItem({
  change,
  isBannerChange,
  isFallbackSequenceChange,
  isModelChange,
  renderBannerComparison,
}: ChangeItemProps) {
  const renderChangeContent = () => {
    if (isBannerChange(change.field)) {
      // Special rendering for banner changes
      return renderBannerComparison();
    }
    
    if (isFallbackSequenceChange(change.field)) {
      // Special rendering for fallback model sequence changes
      return <FallbackSequenceDisplay oldValue={change.oldValue} newValue={change.newValue} />;
    }
    
    if (isModelChange(change.field)) {
      // Special rendering for model changes
      return <ModelChangeDisplay oldValue={change.oldValue} newValue={change.newValue} />;
    }
    
    // Default rendering for other fields
    return <DefaultChangeDisplay oldValue={change.oldValue} newValue={change.newValue} />;
  };

  return (
    <div className="bg-background rounded-lg p-6 border border-primary/10">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center">
          <Icons.edit size={16} className="text-accent" />
        </div>
        <h4 className="text-lg font-semibold text-primary font-body">
          {change.fieldLabel}
        </h4>
      </div>
      
      {renderChangeContent()}
    </div>
  );
}
