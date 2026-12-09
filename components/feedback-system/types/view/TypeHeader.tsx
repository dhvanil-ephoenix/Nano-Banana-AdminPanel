import { Icons } from '@/config/icons';
import { FeedbackType } from '@/lib/types/feedback-dynamic.types';

interface TypeHeaderProps {
    type: FeedbackType;
    onEdit: () => void;
}

export default function TypeHeader({ type, onEdit }: TypeHeaderProps) {
    return (
        <div className="bg-linear-to-r from-accent/10 to-secondary/10 p-8 border-b border-primary/10">
            <div className="flex items-center gap-6">
                {/* Rounded Icon Placeholder (similar to Avatar) */}
                <div className="w-24 h-24 rounded-2xl bg-white border border-primary/10  flex items-center justify-center shrink-0">
                    <Icons.layers size={40} className="text-accent" />
                </div>

                {/* Basic Info */}
                <div className="flex-1">
                    <h2 className="text-3xl font-bold text-primary font-heading mb-2">
                        {type.name}
                    </h2>
                    <p className="text-lg text-secondary font-body mb-3">
                        Configuration and flow details
                    </p>
                    <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize ${type.isActive
                            ? 'bg-accent/20 text-accent'
                            : 'bg-secondary/20 text-secondary'
                            }`}>
                            <span className={`w-1.5 h-1.5 rounded-full mr-2 ${type.isActive ? 'bg-accent' : 'bg-secondary'}`} />
                            {type.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/50 border border-primary/5 text-primary">
                            <Icons.fileText size={16} className="mr-2 text-primary" />
                            {type.key || 'No Key'}
                        </span>

                    </div>
                </div>
            </div>
        </div>
    );
}
