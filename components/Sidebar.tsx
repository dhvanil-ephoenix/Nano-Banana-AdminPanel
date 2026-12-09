'use client';

import { ReactNode, useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Icons } from '@/config/icons';
import SidebarComponent, { SidebarGroup } from '@/components/ui/sidebar-component';
import { navigationData } from '@/config/navigation';

interface SidebarProps {
  onWidthChange?: (width: number) => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

const EXPANDED_WIDTH = 384;
const COLLAPSED_WIDTH = 64;

function createRouteIcon(icon: keyof typeof Icons, size = 16): ReactNode {
  const Icon = Icons[icon] as React.ComponentType<{ size?: number; className?: string }>;
  return <Icon size={size} />;
}

const groupedSidebarItems: SidebarGroup[] = navigationData.map((group) => ({
  id: group.id,
  label: group.label,
  icon: createRouteIcon(group.icon),
  sections: group.sections.map((section) => ({
    id: section.id,
    title: section.title,
    items: section.items.map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      icon: createRouteIcon(item.icon),
    })),
  })),
}));

function findBestGroup(pathname: string) {
  let bestGroupId = groupedSidebarItems[0]?.id ?? 'view';
  let bestScore = -1;

  groupedSidebarItems.forEach((group) => {
    group.sections.forEach((section) => {
      section.items.forEach((item) => {
        const exactMatch = pathname === item.href;
        const nestedMatch = item.href !== '/' && pathname.startsWith(`${item.href}/`);

        if (!exactMatch && !nestedMatch) {
          return;
        }

        const score = item.href.length;
        if (score > bestScore) {
          bestScore = score;
          bestGroupId = group.id;
        }
      });
    });
  });

  return bestGroupId;
}

export default function Sidebar({
  onWidthChange,
  isMobileOpen = false,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sidebarCollapsed') === 'true';
    }
    return false;
  });
  const [selectedGroupId, setSelectedGroupId] = useState(() => findBestGroup(pathname));

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('sidebarCollapsed', String(isCollapsed));
    }
    onWidthChange?.(isCollapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH);
  }, [isCollapsed, onWidthChange]);

  useEffect(() => {
    setSelectedGroupId(findBestGroup(pathname));
  }, [pathname]);

  const handleToggleCollapse = useCallback(() => {
    setIsCollapsed((current) => !current);
  }, []);

  const brand = (
    <div 
      className="flex h-10 w-10 items-center justify-center cursor-pointer"
      onClick={handleToggleCollapse}
    >
      <img src="/images/logo.png" alt="Fotoyan" className="h-8 w-8 object-contain" />
    </div>
  );

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-[999] bg-black/55 lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`fixed left-0 top-0 z-[1000] h-screen overflow-hidden rounded-r-xl transition-transform duration-300 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <SidebarComponent
          brand={brand}
          groups={groupedSidebarItems}
          activeGroupId={selectedGroupId}
          currentPath={pathname}
          isCollapsed={isCollapsed}
          onGroupChange={setSelectedGroupId}
          onToggleCollapse={handleToggleCollapse}
          onNavigate={onMobileClose}
        />

        <div className="border-t border-accent/15 bg-primary px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={onMobileClose}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-secondary text-background transition-all hover:bg-accent hover:text-primary"
          >
            <Icons.close size={18} />
            <span className="text-sm font-medium font-body">Close Menu</span>
          </button>
        </div>
      </motion.aside>
    </>
  );
}
