'use client';

import { useFeaturedPromptSavedBy } from '@/lib/hooks/useFeaturedPromptSavedBy';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useRouter, useParams } from 'next/navigation';
import UsersTable from '@/components/prompts/view/UsersTable';

export default function FeaturedPromptSavedByPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const {
    loading,
    error,
    prompt,
    savedByUsers,
    loadingSaves,
    handleBack,
  } = useFeaturedPromptSavedBy(id);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !prompt) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <Icons.x className="text-red-500" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-primary mb-2">Error</h2>
          <p className="text-secondary mb-6">{error || 'Featured prompt not found'}</p>
          <button
            onClick={() => router.push('/featured-prompts')}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Featured Prompts
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <Breadcrumbs 
          items={[
            { label: 'Featured Prompts', href: '/featured-prompts' },
            { label: 'View Featured Prompt', href: `/featured-prompts/view/${prompt.id}` },
            { label: 'Saved By' }
          ]} 
        />

        <div className="flex items-center justify-between mb-6">
          <div>
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
            >
              <Icons.arrowLeft size={20} />
              <span className="font-body text-sm">Back to Featured Prompt</span>
            </button>
            <h1 className="text-3xl font-bold text-primary font-heading">
              Users who saved "{prompt.title}"
            </h1>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-primary/10 overflow-hidden shadow-sm p-6">
          {loadingSaves ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
            </div>
          ) : savedByUsers.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-background rounded-full flex items-center justify-center mx-auto mb-4">
                <Icons.bookmark size={32} className="text-secondary" />
              </div>
              <h3 className="text-lg font-bold text-primary font-heading mb-2">
                No saves yet
              </h3>
              <p className="text-secondary font-body">
                No users have saved this featured prompt yet.
              </p>
            </div>
          ) : (
            <UsersTable 
              users={savedByUsers.map(u => ({ user: u.user, timestamp: u.savedAt }))} 
              loading={loadingSaves}
              title={`Users who saved "${prompt.title}"`}
              icon="bookmark"
              emptyMessage="No users have saved this featured prompt yet."
              timestampLabel="Saved At" 
              onViewUser={(id) => router.push(`/users/view/${id}`)}
              fullWidth
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
