import { Timestamp } from 'firebase/firestore';

/**
 * Active theme colors applied to the site
 */
export interface ActiveThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

/**
 * Default theme colors (read-only, cannot be edited)
 */
export interface DefaultThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
}

/**
 * Color template for theming
 */
export interface ColorTemplate {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  isDefault: boolean;
  createdAt: Timestamp;
  createdBy: string;
}

/**
 * App settings document containing active colors and default colors
 * Templates are stored in a subcollection
 */
export interface ColorTemplatesDocument {
  activeColors: ActiveThemeColors;
  default: DefaultThemeColors;
}
