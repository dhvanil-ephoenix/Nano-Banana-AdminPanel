import { Icons } from '@/config/icons';

interface DefaultChangeDisplayProps {
  oldValue: any;
  newValue: any;
}

export default function DefaultChangeDisplay({ oldValue, newValue }: DefaultChangeDisplayProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-white rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-secondary/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.arrowLeft size={16} className="text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-2">Previous Value</p>
            <p className="text-sm text-primary font-body break-all">
              {String(oldValue)}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 border border-primary/10">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icons.arrowRight size={16} className="text-accent" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-secondary font-body mb-2">New Value</p>
            <p className="text-sm text-accent font-body font-semibold break-all">
              {String(newValue)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
