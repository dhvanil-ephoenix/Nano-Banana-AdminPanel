import { ModelConfig } from '@/lib/types/app-settings.types';
import { getAppSettings } from './app-settings.service';

/**
 * New Image Generation Request structure
 * Supports multiple images, app settings integration, and fallback models
 */
export interface GenerateImageRequest {
  // Core fields
  prompt: string;
  
  // Image inputs (NEW - replaces inputImageUrl)
  images?: string[];
  
  // Generation type (NEW)
  type?: string;
  
  // From App Settings (REQUIRED)
  defaultModel: ModelConfig;
  forceDefaultModel: boolean;
  
  // Preferred model (OPTIONAL - from prompt or user selection)
  preferredModel?: ModelConfig;
  
  // Fallback sequence (OPTIONAL - from app settings)
  fallbackModelSequence?: ModelConfig[];
  
  // Storage option (OPTIONAL)
  saveToFile?: boolean;
  
  // Try Prompt flag (OPTIONAL)
  tryPrompt?: boolean;
  
  // Legacy fields (for backward compatibility - will be removed)
  provider?: string;
  model?: string;
  inputImageUrl?: string;
}

export interface GenerateImageResponse {
  success: boolean;
  message: string;
  data: {
    promptText: string;
    imageUrl: string;
    generationStatus: string;
    metadata: {
      model: string;
      provider: string;
      parameters: {
        model: string;
      };
      processingTime: number;
      finishReason: string;
    };
  };
  timestamp: string;
}

export interface TryPromptResult {
  provider: string;
  model: string;
  status: 'loading' | 'success' | 'error';
  imageUrl?: string;
  processingTime?: number;
  error?: string;
  metadata?: any;
}

/**
 * Generate image using the backend proxy
 * Supports new API structure with app settings integration
 * Backend handles Firebase authentication
 */
export async function generateImage(
  request: GenerateImageRequest
): Promise<GenerateImageResponse> {
  try {
    // Build request body with new structure
    const requestBody: any = {
      prompt: request.prompt,
      
      // Images (NEW)
      ...(request.images && request.images.length > 0 && { images: request.images }),
      
      // Type (NEW)
      ...(request.type && { type: request.type }),
      
      // From App Settings (REQUIRED)
      defaultModel: request.defaultModel,
      forceDefaultModel: request.forceDefaultModel,
      
      // Preferred model (OPTIONAL)
      ...(request.preferredModel && { preferredModel: request.preferredModel }),
      
      // Fallback sequence (OPTIONAL - only if not forcing default)
      ...(!request.forceDefaultModel && request.fallbackModelSequence && request.fallbackModelSequence.length > 0 && {
        fallbackModelSequence: request.fallbackModelSequence
      }),
      
      // Storage option (OPTIONAL)
      ...(request.saveToFile !== undefined && { saveToFile: request.saveToFile }),

      // Try prompt flag (OPTIONAL)
      ...(request.tryPrompt !== undefined && { tryPrompt: request.tryPrompt }),
    };
    
    const response = await fetch('/api/images/generate', {
      method: 'POST',
      credentials: 'include', // Sends admin_token cookie
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    // Return the data directly, even if success is false
    // This prevents Next.js from triggering the Unhandled Error Overlay for expected API failures
    if (!response.ok || !data.success) {
      return {
        success: false,
        message: data.message || 'Image generation failed',
        data: data.data || null,
        timestamp: new Date().toISOString()
      } as GenerateImageResponse;
    }

    return data;
  } catch (error: any) {
    // Return a structured failure instead of throwing
    return {
      success: false,
      message: error.message || 'Failed to generate image',
      data: null as any,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Try prompt with multiple models
 * Integrates with app settings for default model and fallback configuration
 * Supports multiple input images
 */
export async function tryPromptWithAllModels(
  promptText: string,
  inputImageUrls: string[],
  models: ModelConfig[],
  onProgress?: (result: TryPromptResult) => void
): Promise<TryPromptResult[]> {
  // Get app settings for default model and fallback configuration
  const appSettings = await getAppSettings();
  
  if (!appSettings) {
    throw new Error('Failed to load app settings. Please check your configuration.');
  }
  
  // Validate app settings
  if (!appSettings.defaultModel || !appSettings.defaultModel.provider || !appSettings.defaultModel.model) {
    throw new Error('Default model not configured in app settings. Please configure it first.');
  }
  
  if (appSettings.forceDefaultModel === undefined || appSettings.forceDefaultModel === null) {
    throw new Error('forceDefaultModel not configured in app settings.');
  }
  
  const results: TryPromptResult[] = [];

  // Initialize all results with loading state
  models.forEach((modelConfig) => {
    const initialResult: TryPromptResult = {
      provider: modelConfig.provider,
      model: modelConfig.model,
      status: 'loading',
    };
    results.push(initialResult);
    if (onProgress) {
      onProgress(initialResult);
    }
  });

  // Generate images in parallel
  const promises = models.map(async (modelConfig, index) => {
    try {
      const startTime = Date.now();
      
      // Determine generation type
      const generationType = inputImageUrls && inputImageUrls.length > 0 
        ? 'image-to-image' 
        : 'text-to-image';
      
      const response = await generateImage({
        prompt: promptText,
        
        // Images (NEW)
        images: inputImageUrls && inputImageUrls.length > 0 ? inputImageUrls : undefined,
        
        // Type (NEW)
        type: generationType,
        
        // From App Settings (REQUIRED)
        defaultModel: appSettings.defaultModel,
        forceDefaultModel: appSettings.forceDefaultModel,
        
        // Use selected model as preferred (OPTIONAL)
        preferredModel: modelConfig,
        
        // Fallback sequence from app settings (OPTIONAL)
        fallbackModelSequence: appSettings.fallbackModelSequence,
        
        // Save to file
        saveToFile: true,
        
        // Indicate this is a test generation
        tryPrompt: true,
      });

      const processingTime = Date.now() - startTime;

      if (!response.success) {
        throw new Error(response.message || 'Image generation failed');
      }

      const result: TryPromptResult = {
        provider: modelConfig.provider,
        model: modelConfig.model,
        status: 'success',
        imageUrl: response.data.imageUrl,
        processingTime: response.data?.metadata?.processingTime || processingTime,
        metadata: response.data?.metadata,
      };

      results[index] = result;
      if (onProgress) {
        onProgress(result);
      }

      return result;
    } catch (error: any) {
      const result: TryPromptResult = {
        provider: modelConfig.provider,
        model: modelConfig.model,
        status: 'error',
        error: error.message || 'Failed to generate image',
      };

      results[index] = result;
      if (onProgress) {
        onProgress(result);
      }

      return result;
    }
  });

  await Promise.allSettled(promises);

  return results;
}
