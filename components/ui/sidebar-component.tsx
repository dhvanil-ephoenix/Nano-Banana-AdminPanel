'use client';

import type { ReactNode } from 'react';
import { useMemo, useRef, useLayoutEffect, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useMotionValue, animate as motionAnimate } from 'framer-motion';
import { Icons } from '@/config/icons';

export interface SidebarLinkItem {
  id: string;
  label: string;
  href: string;
  icon?: ReactNode;
  keywords?: string[];
}

export interface SidebarSection {
  id: string;
  title: string;
  items: SidebarLinkItem[];
}

export interface SidebarGroup {
  id: string;
  label: string;
  icon: ReactNode;
  sections: SidebarSection[];
}

interface SidebarComponentProps {
  brand: React.ReactNode;
  groups: SidebarGroup[];
  activeGroupId: string;
  currentPath: string;
  isCollapsed: boolean;
  onGroupChange: (groupId: string) => void;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
}

function getRouteMatchScore(currentPath: string, href: string) {
  if (currentPath === href) {
    return href.length + 1000;
  }

  if (href !== '/' && currentPath.startsWith(`${href}/`)) {
    return href.length;
  }

  return -1;
}

export default function SidebarComponent({
  brand,
  groups,
  activeGroupId,
  currentPath,
  isCollapsed,
  onGroupChange,
  onToggleCollapse,
  onNavigate,
}: SidebarComponentProps) {
  const [searchValue, setSearchValue] = useState('');

  const activeGroup =
    groups.find((group) => group.id === activeGroupId) ??
    groups[0] ?? {
      id: 'empty',
      label: 'Navigation',
      icon: null,
      sections: [],
    };

  const filteredSections = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) {
      return activeGroup.sections;
    }

    return activeGroup.sections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => {
          const haystack = [item.label, item.href, ...(item.keywords ?? [])]
            .join(' ')
            .toLowerCase();
          return haystack.includes(query);
        }),
      }))
      .filter((section) => section.items.length > 0);
  }, [activeGroup.sections, searchValue]);

  const activeHref = useMemo(() => {
    let bestHref: string | null = null;
    let bestScore = -1;

    activeGroup.sections.forEach((section) => {
      section.items.forEach((item) => {
        const score = getRouteMatchScore(currentPath, item.href);
        if (score > bestScore) {
          bestScore = score;
          bestHref = item.href;
        }
      });
    });

    return bestHref;
  }, [activeGroup.sections, currentPath]);

  const STORAGE_KEY = 'l1_active_group_index';

  const activeGroupIndex = useMemo(
    () => groups.findIndex((g) => g.id === activeGroupId),
    [groups, activeGroupId]
  );

  // Motion value controls the Y position of the single shared highlight indicator
  const y = useMotionValue(activeGroupIndex * 48);

  // On mount: read prev position from sessionStorage and spring from it to current
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = sessionStorage.getItem(STORAGE_KEY);
    const prevIdx = stored !== null ? parseInt(stored, 10) : activeGroupIndex;
    const clampedPrev = Math.max(0, Math.min(prevIdx, groups.length - 1));

    if (clampedPrev !== activeGroupIndex) {
      // Start at previous position then spring to current
      y.set(clampedPrev * 48);
      motionAnimate(y, activeGroupIndex * 48, {
        type: 'spring',
        stiffness: 350,
        damping: 30,
      });
    } else {
      y.set(activeGroupIndex * 48);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on mount — intentionally empty

  // Track previous index to detect L1 button clicks within the same mount
  const prevIndexRef = useRef(activeGroupIndex);
  useEffect(() => {
    if (prevIndexRef.current === activeGroupIndex) return;
    // User clicked a different L1 group while on this page — spring to new position
    motionAnimate(y, activeGroupIndex * 48, {
      type: 'spring',
      stiffness: 350,
      damping: 30,
    });
    prevIndexRef.current = activeGroupIndex;
  }, [activeGroupIndex, y]);

  // Always persist current index for the next page's mount animation
  useEffect(() => {
    if (typeof window !== 'undefined' && activeGroupIndex >= 0) {
      sessionStorage.setItem(STORAGE_KEY, String(activeGroupIndex));
    }
  }, [activeGroupIndex]);

  return (
    <div className="flex h-full w-full bg-primary">
      <div className="flex w-16 flex-col items-center gap-2 border-r border-accent/15 rounded-r-xl p-4 bg-primary">
        <div className="mb-2 flex size-10 items-center justify-center">{brand}</div>

        <div className="relative flex flex-1 flex-col items-center gap-2 overflow-y-auto overflow-x-hidden">
          {/* Single always-mounted highlight — uses imperative motion value so it
              survives across full Sidebar remounts (each page has its own AdminLayout). */}
          {activeGroupIndex >= 0 && (
            <motion.div
              className="absolute left-0 top-0 size-10 min-w-10 rounded-lg bg-accent shadow-sm pointer-events-none"
              style={{ y }}
            />
          )}

          {groups.map((group) => {
            const isActive = group.id === activeGroupId;

            return (
              <button
                key={group.id}
                type="button"
                onClick={() => onGroupChange(group.id)}
                className={`group relative flex size-10 min-w-10 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'text-primary'
                    : 'text-background/65 hover:bg-secondary/50 hover:text-background'
                }`}
                aria-label={group.label}
                title={group.label}
              >
                <span className="relative z-10 flex items-center justify-center">
                  {group.icon}
                </span>
                <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 hidden -translate-y-1/2 whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-xs font-medium text-background shadow-lg group-hover:block lg:group-hover:block">
                  {group.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="mt-auto flex size-10 min-w-10 items-center justify-center rounded-lg bg-secondary text-background transition-all hover:bg-accent hover:text-primary"
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <Icons.chevronRight size={18} /> : <Icons.chevronLeft size={18} />}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {!isCollapsed && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden bg-primary h-full"
          >
            <div className="flex w-80 min-w-80 flex-col gap-4 p-4 h-full">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-background font-heading">
                {activeGroup.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="flex size-10 min-w-10 flex-shrink-0 items-center justify-center rounded-lg border border-accent/15 text-background/65 transition-all hover:bg-secondary/50 hover:text-background"
              aria-label="Collapse details panel"
            >
              <Icons.chevronLeft size={18} />
            </button>
          </div>

          <div className="relative">
            <Icons.search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-background/40"
            />
            <input
              type="text"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search routes..."
              className="h-11 w-full rounded-xl bg-secondary/35 pl-10 pr-10 text-sm text-background outline-none transition-all placeholder:text-background/35 focus:border-accent/40 focus:bg-secondary/50"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => setSearchValue('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-background/40 transition-colors hover:text-background"
                aria-label="Clear search"
              >
                <Icons.circleX size={16} />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredSections.length === 0 ? (
              <div className="rounded-xl  border-accent/15 bg-secondary/25 px-4 py-6 text-sm text-background/55">
                No routes matched your search.
              </div>
            ) : (
              <div className="space-y-5">
                {filteredSections.map((section) => (
                  <div key={section.id}>
                    <p className="mb-2 px-1 text-xs font-medium uppercase tracking-[0.1em] text-background/40">
                      {section.title}
                    </p>
                    <div className="space-y-1.5">
                      {section.items.map((item) => {
                        const active = activeHref === item.href;

                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={onNavigate}
                            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all active:scale-[0.97] ${
                              active
                                ? 'bg-accent/70 text-primary font-semibold shadow-sm'
                                : 'text-background/78 hover:bg-secondary/40 hover:text-background'
                            }`}
                          >
                            <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${active ? 'bg-accent/90' : 'bg-accent/50'}`}>
                              {item.icon ?? <Icons.cornerDownRight size={15} />}
                            </span>
                            <span className="min-w-0 truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
