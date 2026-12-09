'use client';

import { useRouter } from 'next/navigation';
import { Icons } from '@/config/icons';
import { RecentItem } from '@/lib/types/dashboard.types';

interface RecentItemsListProps {
  items: RecentItem[];
  emptyMessage: string;
  viewRoute: string;
  iconType: 'user' | 'category' | 'prompt' | 'feedback';
}

export default function RecentItemsList({
  items,
  emptyMessage,
  viewRoute,
  iconType,
}: RecentItemsListProps) {
  const router = useRouter();

  if (items.length === 0) {
    return <p className="text-secondary text-sm text-center py-4">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-0 border border-primary/10 rounded-lg overflow-hidden">
      {items.map((item, index) => (
        <div
          key={item.id}
          className={`flex items-center justify-between px-4 py-3 transition-colors ${
            index % 2 === 0
              ? 'bg-white hover:bg-background/50'
              : 'bg-background hover:bg-background/70'
          }`}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Image/Icon */}
            {iconType === 'user' && (
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                {item.imageUrl && item.imageUrl.trim() !== '' ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = `<div class="w-full h-full bg-secondary flex items-center justify-center text-white font-semibold text-sm">${item.name.charAt(0).toUpperCase()}</div>`;
                      }
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-secondary flex items-center justify-center text-white font-semibold text-sm">
                    {item.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            )}

            {iconType === 'category' && (
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-accent/20 flex items-center justify-center flex-shrink-0">
                {item.imageUrl && item.imageUrl.trim() !== '' ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = '';
                        parent.className = 'relative w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center flex-shrink-0';
                        const icon = document.createElement('div');
                        icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-accent"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"></path></svg>';
                        parent.appendChild(icon.firstChild!);
                      }
                    }}
                  />
                ) : (
                  <Icons.categories size={20} className="text-accent" />
                )}
              </div>
            )}

            {iconType === 'prompt' && (
              <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-secondary/20 flex items-center justify-center flex-shrink-0">
                {item.imageUrl && item.imageUrl.trim() !== '' ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      const parent = target.parentElement;
                      if (parent) {
                        parent.innerHTML = '';
                        parent.className = 'relative w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center flex-shrink-0';
                        const icon = document.createElement('div');
                        icon.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-secondary"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg>';
                        parent.appendChild(icon.firstChild!);
                      }
                    }}
                  />
                ) : (
                  <Icons.images size={20} className="text-secondary" />
                )}
              </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-primary truncate font-body">
                {item.name}
              </p>
              {item.email && iconType === 'user' && (
                <p className="text-xs text-secondary truncate font-body">{item.email}</p>
              )}
              {item.additionalInfo && (
                <p className="text-xs text-secondary truncate font-body flex items-center gap-1">
                  {item.additionalInfo}
                  {item.rating && (
                    <span className="inline-flex items-center">
                      <Icons.star size={12} className="text-yellow-500 fill-yellow-500" />
                    </span>
                  )}
                </p>
              )}
              <p className="text-xs text-secondary/70 font-body mt-0.5">
                {new Date(item.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* View Button */}
          <button
            onClick={() => router.push(`${viewRoute}/${item.id}`)}
            className="ml-2 p-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-all flex-shrink-0 cursor-pointer"
            title={`View ${iconType}`}
          >
            <Icons.eye size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
