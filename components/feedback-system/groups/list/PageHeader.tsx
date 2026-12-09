import { Icons } from '@/config/icons';
import Link from 'next/link';

interface PageHeaderProps {
    totalGroups: number;
}

export default function PageHeader({ totalGroups }: PageHeaderProps) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-4xl font-bold text-primary font-heading">Feedback Groups</h1>
                <p className="text-secondary mt-2 font-body">Manage feedback group configurations and assignments</p>
            </div>
            <div className="flex items-center gap-3">
                <Link
                    href="/feedback-system/groups/trash"
                    className="flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
                >
                    <Icons.trash size={20} />
                    <span>View Trash</span>
                </Link>
                <Link
                    href="/feedback-system/groups/add"
                    className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
                >
                    <Icons.plus size={20} />
                    <span>Add Group</span>
                </Link>
            </div>
        </div>
    );
}
