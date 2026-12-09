import {
  doc,
  getDoc,
  updateDoc,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { ColorTemplate, ColorTemplatesDocument, ActiveThemeColors, DefaultThemeColors } from '@/lib/types/theme.types';

const COLLECTION_NAME = 'app_settings';
const DOCUMENT_ID = 'color_templates';
const TEMPLATES_SUBCOLLECTION = 'templates';

// Cache to prevent excessive Firebase reads
let cachedActiveColors: ActiveThemeColors | null = null;
let cachedDefaultColors: DefaultThemeColors | null = null;
let cachedTemplates: ColorTemplate[] | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5000; // 5 seconds cache

/**
 * Get active theme colors with caching
 */
export async function getActiveColors(forceRefresh: boolean = false): Promise<ActiveThemeColors | null> {
  const now = Date.now();
  
  // Return cached data if available and not expired
  if (!forceRefresh && cachedActiveColors && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedActiveColors;
  }
  
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data() as ColorTemplatesDocument;
      cachedActiveColors = data.activeColors || null;
      lastFetchTime = now;
      return cachedActiveColors;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting active colors:', error);
    return null;
  }
}

/**
 * Get default theme colors (read-only)
 */
export async function getDefaultColors(forceRefresh: boolean = false): Promise<DefaultThemeColors | null> {
  const now = Date.now();
  
  // Return cached data if available and not expired
  if (!forceRefresh && cachedDefaultColors && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedDefaultColors;
  }
  
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const data = docSnap.data() as ColorTemplatesDocument;
      cachedDefaultColors = data.default || null;
      lastFetchTime = now;
      return cachedDefaultColors;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting default colors:', error);
    return null;
  }
}

/**
 * Update active theme colors and clear cache
 */
export async function updateActiveColors(colors: ActiveThemeColors): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    await updateDoc(docRef, {
      activeColors: colors,
    });
    // Clear cache after update
    cachedActiveColors = colors;
    lastFetchTime = Date.now();
  } catch (error) {
    console.error('Error updating active colors:', error);
    throw error;
  }
}

/**
 * Get all color templates from subcollection with caching
 */
export async function getColorTemplates(forceRefresh: boolean = false): Promise<ColorTemplate[]> {
  const now = Date.now();
  
  // Return cached data if available and not expired
  if (!forceRefresh && cachedTemplates && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedTemplates;
  }
  
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const templatesRef = collection(docRef, TEMPLATES_SUBCOLLECTION);
    const q = query(templatesRef, orderBy('createdAt', 'asc'));
    const querySnapshot = await getDocs(q);
    
    const templates: ColorTemplate[] = [];
    querySnapshot.forEach((doc) => {
      templates.push({
        id: doc.id,
        ...doc.data(),
      } as ColorTemplate);
    });
    
    cachedTemplates = templates;
    lastFetchTime = now;
    return templates;
  } catch (error) {
    console.error('Error getting color templates:', error);
    return [];
  }
}

/**
 * Get active (default) color template
 */
export async function getActiveColorTemplate(): Promise<ColorTemplate | null> {
  try {
    const templates = await getColorTemplates();
    const activeTemplate = templates.find(t => t.isDefault === true);
    return activeTemplate || null;
  } catch (error) {
    console.error('Error getting active color template:', error);
    return null;
  }
}

/**
 * Create a new color template in subcollection
 */
export async function createColorTemplate(
  name: string,
  colors: ColorTemplate['colors'],
  createdBy: string
): Promise<string> {
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const templatesRef = collection(docRef, TEMPLATES_SUBCOLLECTION);
    
    const newTemplate = {
      name,
      colors,
      isDefault: false,
      createdAt: Timestamp.now(),
      createdBy,
    };
    
    const templateDoc = await addDoc(templatesRef, newTemplate);
    
    // Clear cache
    cachedTemplates = null;
    
    return templateDoc.id;
  } catch (error) {
    console.error('Error creating color template:', error);
    throw error;
  }
}

/**
 * Update an existing color template
 */
export async function updateColorTemplate(
  templateId: string,
  name: string,
  colors: ColorTemplate['colors']
): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const templateRef = doc(docRef, TEMPLATES_SUBCOLLECTION, templateId);
    
    await updateDoc(templateRef, {
      name,
      colors,
    });
    
    // Clear cache
    cachedTemplates = null;
  } catch (error) {
    console.error('Error updating color template:', error);
    throw error;
  }
}

/**
 * Set a template as default (active) - applies its colors to activeColors
 */
export async function setDefaultTemplate(templateId: string): Promise<void> {
  try {
    const templates = await getColorTemplates(true); // Force refresh
    
    // Find the template to set as default
    const selectedTemplate = templates.find(t => t.id === templateId);
    if (!selectedTemplate) {
      throw new Error('Template not found');
    }
    
    // Update all templates: set isDefault to false
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const templatesRef = collection(docRef, TEMPLATES_SUBCOLLECTION);
    
    // Update each template's isDefault flag
    const updatePromises = templates.map(async (template) => {
      const templateRef = doc(templatesRef, template.id);
      await updateDoc(templateRef, {
        isDefault: template.id === templateId,
      });
    });
    
    await Promise.all(updatePromises);
    
    // Update activeColors in main document
    await updateDoc(docRef, {
      activeColors: selectedTemplate.colors,
    });
    
    // Update cache
    cachedTemplates = null;
    cachedActiveColors = selectedTemplate.colors;
    lastFetchTime = Date.now();
  } catch (error) {
    console.error('Error setting default template:', error);
    throw error;
  }
}

/**
 * Set all templates' isDefault to false
 * Used when manually editing active colors or restoring to default
 */
export async function clearAllDefaultTemplates(): Promise<void> {
  try {
    const templates = await getColorTemplates(true); // Force refresh
    
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const templatesRef = collection(docRef, TEMPLATES_SUBCOLLECTION);
    
    // Update each template's isDefault flag to false
    const updatePromises = templates.map(async (template) => {
      const templateRef = doc(templatesRef, template.id);
      await updateDoc(templateRef, {
        isDefault: false,
      });
    });
    
    await Promise.all(updatePromises);
    
    // Clear cache
    cachedTemplates = null;
  } catch (error) {
    console.error('Error clearing default templates:', error);
    throw error;
  }
}

/**
 * Delete a color template
 */
export async function deleteColorTemplate(templateId: string): Promise<void> {
  try {
    const templates = await getColorTemplates(true);
    
    // Don't allow deleting the default template
    const templateToDelete = templates.find(t => t.id === templateId);
    if (templateToDelete?.isDefault) {
      throw new Error('Cannot delete the default template');
    }
    
    const docRef = doc(db, COLLECTION_NAME, DOCUMENT_ID);
    const templateRef = doc(docRef, TEMPLATES_SUBCOLLECTION, templateId);
    
    await deleteDoc(templateRef);
    
    // Clear cache
    cachedTemplates = null;
  } catch (error) {
    console.error('Error deleting color template:', error);
    throw error;
  }
}
