'use client';

import { useRouter } from 'next/navigation';
import { Icons } from '@/config/icons';
import { navigationData } from '@/config/navigation';

export default function QuickActionsCard() {
  const router = useRouter();

  return (
    <div className="bg-white rounded-xl border border-primary/10 p-5 md:p-7 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="rounded-lg bg-accent/10 p-2 text-accent">
          <Icons.panelsTopLeft size={20} />
        </div>
        <h2 className="text-lg md:text-xl font-bold text-primary font-heading">
          Platform Navigation
        </h2>
      </div>
      <div className="flex flex-col gap-4">
        {navigationData.map((group) => {
          const GroupIcon = Icons[group.icon];
          
          return (
            <div key={group.id} className="bg-secondary/5 rounded-xl p-4 md:p-6">
              <div className="flex items-center gap-2 mb-6">
                <GroupIcon size={18} className="text-secondary" />
                <h3 className="text-base font-bold text-primary font-heading uppercase tracking-wide">
                  {group.label}
                </h3>
              </div>
              <div className="flex flex-col gap-6">
                {group.sections.map((section) => (
                  <div key={section.id}>
                    <p className="text-xs font-bold text-secondary/80 font-body mb-3 uppercase tracking-wider pl-1">
                      {section.title}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
                      {section.items.map((action) => {
                        const ActionIcon = Icons[action.icon];
                        return (
                          <button
                            key={action.href}
                            onClick={() => router.push(action.href)}
                            className="flex flex-row items-center justify-start gap-3 p-3 rounded-xl bg-white hover:bg-accent/5 transition-all active:scale-[0.97] cursor-pointer group"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary/5 group-hover:bg-accent/10 transition-colors">
                              <ActionIcon
                                size={18}
                                className="text-secondary group-hover:text-accent transition-colors"
                              />
                            </div>
                            <span className="text-xs md:text-sm font-semibold text-primary/80 group-hover:text-primary font-body text-left line-clamp-2 transition-colors">
                              {action.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
