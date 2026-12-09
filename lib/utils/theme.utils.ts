import { ColorTemplate } from '@/lib/types/theme.types';

/**
 * Apply theme colors to CSS variables
 */
export function applyTheme(colors: ColorTemplate['colors']): void {
  if (typeof document === 'undefined') return;
  
  const root = document.documentElement;
  
  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-secondary', colors.secondary);
  root.style.setProperty('--color-accent', colors.accent);
  root.style.setProperty('--color-background', colors.background);
}

/**
 * Get current theme colors from CSS variables
 */
export function getCurrentThemeColors(): ColorTemplate['colors'] {
  if (typeof document === 'undefined') {
    return {
      primary: '#000000',
      secondary: '#854836',
      accent: '#FFB22C',
      background: '#F7F7F7',
    };
  }
  
  const root = document.documentElement;
  const style = getComputedStyle(root);
  
  return {
    primary: style.getPropertyValue('--color-primary').trim(),
    secondary: style.getPropertyValue('--color-secondary').trim(),
    accent: style.getPropertyValue('--color-accent').trim(),
    background: style.getPropertyValue('--color-background').trim(),
  };
}
