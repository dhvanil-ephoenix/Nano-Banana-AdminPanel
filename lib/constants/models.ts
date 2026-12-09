/**
 * Model Providers Configuration
 */
export const MODEL_PROVIDERS = {
  GEMINI: "gemini",
  OPENAI: "openai",
  GROK: "grok",
} as const;

/**
 * Gemini Models
 */
export const GEMINI_MODELS = {
  GEMINI_2_5_FLASH: "gemini-2.5-flash-image",
  GEMINI_3_PRO: "gemini-3-pro-image-preview",
  GEMINI_3_1_FLASH: "gemini-3.1-flash-image",
} as const;

/**
 * OpenAI Models
 */
export const OPENAI_MODELS = {
  GPT_IMAGE_2: "gpt-image-2",

  // OpenAI GPT-5 Models (Responses API)
  GPT_5_5: "gpt-5.5",
  GPT_5_4: "gpt-5.4",
  GPT_5_4_MINI: "gpt-5.4-mini",
  GPT_5_4_NANO: "gpt-5.4-nano",
  GPT_5_2: "gpt-5.2",
  GPT_5: "gpt-5",
  GPT_5_MINI: "gpt-5-mini",
  GPT_5_NANO: "gpt-5-nano",
} as const;

/**
 * Grok Models
 */
export const GROK_MODELS = {
  GROK_IMAGE_2: "grok-image-2",
} as const;

/**
 * All available models grouped by provider
 */
export const AVAILABLE_MODELS = {
  [MODEL_PROVIDERS.GEMINI]: [
    { value: GEMINI_MODELS.GEMINI_2_5_FLASH, label: "Gemini 2.5 Flash Image" },
    { value: GEMINI_MODELS.GEMINI_3_PRO, label: "Gemini 3 Pro Image Preview" },
    { value: GEMINI_MODELS.GEMINI_3_1_FLASH, label: "Gemini 3.1 Flash Image" },

  ],

  [MODEL_PROVIDERS.OPENAI]: [
    // GPT Image models
    { value: OPENAI_MODELS.GPT_IMAGE_2, label: "GPT Image 2" },

    // GPT-5 models
    { value: OPENAI_MODELS.GPT_5_5, label: "GPT-5.5" },
    { value: OPENAI_MODELS.GPT_5_4, label: "GPT-5.4" },
    { value: OPENAI_MODELS.GPT_5_4_MINI, label: "GPT-5.4-mini" },
    { value: OPENAI_MODELS.GPT_5_4_NANO, label: "GPT-5.4-nano" },
    { value: OPENAI_MODELS.GPT_5_2, label: "GPT-5.2" },
    { value: OPENAI_MODELS.GPT_5, label: "GPT-5" },
    { value: OPENAI_MODELS.GPT_5_MINI, label: "GPT-5-mini (Text to image only)" },
    { value: OPENAI_MODELS.GPT_5_NANO, label: "GPT-5-nano (Text to image only)" },
  ],

  [MODEL_PROVIDERS.GROK]: [
    { value: GROK_MODELS.GROK_IMAGE_2, label: "Grok Image 2 (Currently unavailable)" },
  ],
} as const;

/**
 * Provider display names
 */
export const PROVIDER_LABELS = {
  [MODEL_PROVIDERS.GEMINI]: "Google Gemini",
  [MODEL_PROVIDERS.OPENAI]: "OpenAI",
  [MODEL_PROVIDERS.GROK]: "xAI (Grok)",
} as const;

/**
 * Get all providers as array
 */
export function getAllProviders() {
  return Object.values(MODEL_PROVIDERS);
}

/**
 * Get models for a specific provider
 */
export function getModelsForProvider(provider: string) {
  return AVAILABLE_MODELS[provider as keyof typeof AVAILABLE_MODELS] || [];
}

/**
 * Get provider label
 */
export function getProviderLabel(provider: string) {
  return PROVIDER_LABELS[provider as keyof typeof PROVIDER_LABELS] || provider;
}

/**
 * Get model label
 */
export function getModelLabel(provider: string, model: string) {
  const models = getModelsForProvider(provider);
  const found = models.find((m) => m.value === model);
  return found?.label || model;
}

/**
 * All models as a flat array for testing
 */
export const ALL_MODELS = [
  // Gemini
  { provider: MODEL_PROVIDERS.GEMINI, model: GEMINI_MODELS.GEMINI_2_5_FLASH },
  { provider: MODEL_PROVIDERS.GEMINI, model: GEMINI_MODELS.GEMINI_3_PRO },
  { provider: MODEL_PROVIDERS.GEMINI, model: GEMINI_MODELS.GEMINI_3_1_FLASH },


  // OpenAI GPT Image
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_IMAGE_2 },

  // GPT-5
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_5 },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_4 },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_4_MINI },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_4_NANO },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_2 },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5 },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_MINI },
  { provider: MODEL_PROVIDERS.OPENAI, model: OPENAI_MODELS.GPT_5_NANO },

  // Grok
  { provider: MODEL_PROVIDERS.GROK, model: GROK_MODELS.GROK_IMAGE_2 },
];
