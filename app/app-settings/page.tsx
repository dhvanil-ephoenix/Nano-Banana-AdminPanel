'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAppSettings } from '@/lib/contexts/AppSettingsContext';
import { exportAppSettings } from '@/lib/utils/exportAppSettings';
import { useToast } from '@/components/shared/Toast';

const quickActions = [
  {
    id: 'app-settings-general',
    label: 'General Settings',
    href: '/app-settings/general',
    icon: Icons.appSettings,
  },
  {
    id: 'app-settings-models',
    label: 'AI Models',
    href: '/app-settings/models',
    icon: Icons.cpu,
  },
  {
    id: 'app-settings-security',
    label: 'Security',
    href: '/app-settings/security',
    icon: Icons.shield,
  },
  {
    id: 'app-settings-content',
    label: 'Content & Legal',
    href: '/app-settings/content',
    icon: Icons.fileText,
  },
  {
    id: 'app-settings-banners',
    label: 'Banners',
    href: '/app-settings/banners',
    icon: Icons.images,
  },
  {
    id: 'app-settings-theme',
    label: 'Theme Colors',
    href: '/settings/theme',
    icon: Icons.palette,
  },
  {
    id: 'app-settings-image-config',
    label: 'Image Config',
    href: '/app-settings/image-config',
    icon: Icons.images,
  },
  {
    id: 'app-settings-activity',
    label: 'Activity Log',
    href: '/app-settings-activity',
    icon: Icons.clock,
  },
];

export default function AppSettingsPage() {
  const router = useRouter();
  const { settings, refetch } = useAppSettings();
  const { showToast } = useToast();
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Fetch fresh data when landing page is visited
  useEffect(() => {
    refetch();
  }, [refetch]);

  // Format timestamp
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Never';
    
    try {
      let date: Date;
      
      if (timestamp && typeof timestamp.toDate === 'function') {
        date = timestamp.toDate();
      } else if (timestamp && timestamp.seconds) {
        date = new Date(timestamp.seconds * 1000);
      } else {
        date = new Date(timestamp);
      }
      
      if (isNaN(date.getTime())) {
        return 'Never';
      }
      
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(date);
    } catch (error) {
      console.error('Error formatting timestamp:', error);
      return 'Never';
    }
  };

  const handleExport = (format: 'csv' | 'json') => {
    try {
      exportAppSettings(format, settings);
      showToast(`All app settings exported as ${format.toUpperCase()}`, 'success');
      setShowExportMenu(false);
    } catch (err) {
      console.error('Error exporting settings:', err);
      showToast('Failed to export settings', 'error');
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[{ label: 'App Settings' }]} />

        {/* Header with Export Button */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-primary font-heading">
              App Settings
            </h1>
            <p className="text-sm md:text-base text-secondary mt-2 font-body">
              Configure and manage all application settings
            </p>
          </div>

          {/* Export Button */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-lg font-semibold  text-sm text-primary hover:bg-background transition-colors border border-primary/10"
            >
              <Icons.download size={20} />
              <span className="hidden md:inline">Export All</span>
              <Icons.chevronDown size={16} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
            </button>

            {showExportMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowExportMenu(false)}
                />
                
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-primary/10 z-20">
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
                      Export complete configuration
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg border border-primary/10 p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg md:text-xl font-bold text-primary font-heading">
              Quick Actions
            </h2>
            {settings?.lastUpdated && (
              <div className="flex items-center gap-2 text-sm text-secondary">
                <Icons.clock size={16} />
                <span>Last updated: {formatTimestamp(settings.lastUpdated)}</span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={() => router.push(action.href)}
                  className="flex flex-col items-center gap-2 p-3 md:p-4 rounded-lg bg-background hover:bg-accent/10 transition-all border border-primary/10 hover:border-accent cursor-pointer"
                >
                  <IconComponent size={20} className="md:w-6 md:h-6 text-accent" />
                  <span className="text-xs md:text-sm font-medium text-primary font-body text-center">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
