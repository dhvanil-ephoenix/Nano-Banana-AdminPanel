import { ImageMap } from './common.types';

export interface BannerPrompt {
  promptId: string;
  order: number;
  image?: ImageMap | null;
}

export interface BannerPromptDraft extends BannerPrompt {
  previewUrl?: string;
  tempImageDataUrl?: string;
  tempImageFileName?: string;
}

export interface BannerPendingImage {
  previewUrl: string;
  file: File;
  tempImageFileName: string;
}

export interface ModelConfig {
  provider: string; // 'gemini', 'openai', etc.
  model: string;    // 'gemini-2.5-flash-image', 'dall-e-3', etc.
}

export interface ImageGenerationConfig {
  imageGenerationEndpoint: string;
  imageGenerationApiDoc: string;
  apiPrefix: string;
  apiVersion: string;
  imageUrlPrefix: string;
  thumbnailUrlPrefix: string;
}

export interface GoogleReviewConfig {
  googleReviewVersion: string;
  googleReviewVersionCode: string;
}

export interface AppSettings {
  id: string;
  languagesSupported: string[];
  privacyPolicy: string;
  terms: string;
  premiumTerms: string;
  deleteAccountReq: string;
  minimumVersion: string;
  liveVersion: string;
  googleReview: GoogleReviewConfig;
  imageConfig: ImageGenerationConfig;
  stagingImageConfig: ImageGenerationConfig;
  banners: BannerPrompt[];
  maxAccountsPerDevice: number;
  defaultModel: ModelConfig;
  forceDefaultModel: boolean;
  fallbackModelSequence: ModelConfig[];
  lastUpdated?: any; // Firestore Timestamp
  lastUpdatedBy?: string; // Admin email or name
}

export interface UpdateAppSettingsInput {
  languagesSupported?: string[];
  privacyPolicy?: string;
  terms?: string;
  premiumTerms?: string;
  deleteAccountReq?: string;
  minimumVersion?: string;
  liveVersion?: string;
  googleReview?: GoogleReviewConfig;
  imageConfig?: ImageGenerationConfig;
  stagingImageConfig?: ImageGenerationConfig;
  banners?: BannerPrompt[];
  maxAccountsPerDevice?: number;
  defaultModel?: ModelConfig;
  forceDefaultModel?: boolean;
  fallbackModelSequence?: ModelConfig[];
}
