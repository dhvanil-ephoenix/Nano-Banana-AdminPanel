import { Icons } from '@/config/icons';
import { ActiveThemeColors } from '@/lib/types/theme.types';

interface ActiveThemeSectionProps {
  activeColors: ActiveThemeColors;
  setActiveColors: (colors: ActiveThemeColors) => void;
  hasChanges: boolean;
  saving: boolean;
  onSave: () => void;
  onRestoreToDefault: () => void;
}

export default function ActiveThemeSection({
  activeColors,
  setActiveColors,
  hasChanges,
  saving,
  onSave,
  onRestoreToDefault,
}: ActiveThemeSectionProps) {
  return (
    <div className="bg-white rounded-lg border border-primary/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-primary font-heading">
            Active Theme Colors
          </h2>
          <p className="text-sm text-secondary mt-1">
            These are the colors currently applied to your application
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onRestoreToDefault}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10 disabled:opacity-50"
          >
            <Icons.rotateCcw size={20} />
            <span>Restore to Default</span>
          </button>
          <button
            onClick={onSave}
            disabled={saving || !hasChanges}
            className="flex items-center gap-2 px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Icons.save size={20} />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Color Pickers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Primary Color */}
        <div>
          <label className="block text-sm font-semibold text-primary font-body mb-3">
            Primary Color
          </label>
          <div className="space-y-3">
            <input
              type="color"
              value={activeColors.primary}
              onChange={(e) => setActiveColors({ ...activeColors, primary: e.target.value })}
              className="w-full h-24 rounded-lg border border-primary/10 cursor-pointer"
            />
            <input
              type="text"
              value={activeColors.primary}
              onChange={(e) => setActiveColors({ ...activeColors, primary: e.target.value })}
              placeholder="#000000"
              className="w-full px-4 py-2 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>

        {/* Secondary Color */}
        <div>
          <label className="block text-sm font-semibold text-primary font-body mb-3">
            Secondary Color
          </label>
          <div className="space-y-3">
            <input
              type="color"
              value={activeColors.secondary}
              onChange={(e) => setActiveColors({ ...activeColors, secondary: e.target.value })}
              className="w-full h-24 rounded-lg border border-primary/10 cursor-pointer"
            />
            <input
              type="text"
              value={activeColors.secondary}
              onChange={(e) => setActiveColors({ ...activeColors, secondary: e.target.value })}
              placeholder="#854836"
              className="w-full px-4 py-2 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>

        {/* Accent Color */}
        <div>
          <label className="block text-sm font-semibold text-primary font-body mb-3">
            Accent Color
          </label>
          <div className="space-y-3">
            <input
              type="color"
              value={activeColors.accent}
              onChange={(e) => setActiveColors({ ...activeColors, accent: e.target.value })}
              className="w-full h-24 rounded-lg border border-primary/10 cursor-pointer"
            />
            <input
              type="text"
              value={activeColors.accent}
              onChange={(e) => setActiveColors({ ...activeColors, accent: e.target.value })}
              placeholder="#FFB22C"
              className="w-full px-4 py-2 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>

        {/* Background Color */}
        <div>
          <label className="block text-sm font-semibold text-primary font-body mb-3">
            Background Color
          </label>
          <div className="space-y-3">
            <input
              type="color"
              value={activeColors.background}
              onChange={(e) => setActiveColors({ ...activeColors, background: e.target.value })}
              className="w-full h-24 rounded-lg border border-primary/10 cursor-pointer"
            />
            <input
              type="text"
              value={activeColors.background}
              onChange={(e) => setActiveColors({ ...activeColors, background: e.target.value })}
              placeholder="#F7F7F7"
              className="w-full px-4 py-2 border border-primary/10 rounded-lg text-sm font-mono text-primary bg-background focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="mt-6 bg-background rounded-lg border border-primary/10 p-6">
        <h3 className="text-sm font-semibold text-primary mb-4">Live Preview</h3>
        <div 
          className="rounded-lg p-6 border"
          style={{ 
            backgroundColor: activeColors.background,
            borderColor: activeColors.primary + '20'
          }}
        >
          <h4 
            className="text-2xl font-bold mb-2 font-heading"
            style={{ color: activeColors.primary }}
          >
            Sample Heading
          </h4>
          <p 
            className="text-sm mb-4 font-body"
            style={{ color: activeColors.secondary }}
          >
            This is how secondary text will look in your theme.
          </p>
          <button
            className="px-4 py-2 rounded-lg font-semibold"
            style={{ 
              backgroundColor: activeColors.accent,
              color: activeColors.primary
            }}
          >
            Sample Button
          </button>
        </div>
      </div>
    </div>
  );
}
