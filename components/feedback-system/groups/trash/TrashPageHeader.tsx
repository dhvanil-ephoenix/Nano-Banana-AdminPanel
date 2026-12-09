import { Icons } from '@/config/icons';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface TrashPageHeaderProps {
    totalGroups: number;
    onExport: (format: 'csv' | 'json') => void;
}

export default function TrashPageHeader({ totalGroups, onExport }: TrashPageHeaderProps) {
    const router = useRouter();
    const [showExportMenu, setShowExportMenu] = useState(false);

    const handleExport = (format: 'csv' | 'json') => {
        onExport(format);
        setShowExportMenu(false);
    };

    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-4xl font-bold text-primary font-heading">
                    Deleted Groups
                </h1>
                <p className="text-secondary mt-2 font-body">
                    Restore or permanently delete feedback groups
                </p>
            </div>
            <div className="flex items-center gap-3">
                {/* Export Button (Placeholder for now as per design pattern) */}
                <div className="relative">
                    <button
                        onClick={() => setShowExportMenu(!showExportMenu)}
                        className="flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
                    >
                        <Icons.download size={20} />
                        <span>Export</span>
                        <Icons.chevronDown size={16} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Export Dropdown Menu */}
                    {showExportMenu && (
                        <>
                            <div
                                className="fixed inset-0 z-10"
                                onClick={() => setShowExportMenu(false)}
                            />
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg border border-primary/10 z-20">
                                <div className="py-2">
                                    <button
                                        onClick={() => handleExport('csv')}
                                        className="w-full px-4 py-2 text-left text-sm text-primary hover:bg-background transition-colors flex items-center gap-2"
                                    >
                                        <Icons.fileText size={16} />
                                        <span>Export as CSV</span>
                                    </button>
                                    <button
                                        onClick={() => handleExport('json')}
                                        className="w-full px-4 py-2 text-left text-sm text-primary hover:bg-background transition-colors flex items-center gap-2"
                                    >
                                        <Icons.code size={16} />
                                        <span>Export as JSON</span>
                                    </button>
                                </div>
                                <div className="border-t border-primary/10 px-4 py-2">
                                    <p className="text-xs text-secondary">
                                        {totalGroups} group{totalGroups !== 1 ? 's' : ''} will be exported
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Back to Groups Button */}
                <button
                    onClick={() => router.push('/feedback-system/groups')}
                    className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all font-body"
                >
                    <Icons.arrowLeft size={20} />
                    <span>Back to Groups</span>
                </button>
            </div>
        </div>
    );
}
