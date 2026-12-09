import { Timestamp } from 'firebase/firestore';

export interface TryPromptGeneration {
  id: string; // Auto-generated document ID
  batchId: string; // Groups all models tested in one "Start Testing" click

  // Who tested it
  testedBy: string; // Admin AuthUser.id
  testedByName?: string;
  testedByEmail?: string;

  // Which prompt was tested
  sourceType: 'prompt' | 'featured-prompt';
  promptId?: string; // Present only when tested from an existing saved prompt
  promptTitle?: string;
  promptText: string; // Final text sent to the model, after {{variable}} injection

  // Input images (Album-sourced only — device/local uploads are never stored)
  inputImages?: string[];
  hasTemporaryInput: boolean;

  // Model + output
  provider: string;
  model: string;
  status: 'success' | 'error';
  outputImageUrl?: string;
  processingTime?: number;
  errorMessage?: string;

  createdAt: Timestamp;
}

export interface CreateTryPromptGenerationInput {
  batchId: string;
  testedBy: string;
  testedByName?: string;
  testedByEmail?: string;
  sourceType: 'prompt' | 'featured-prompt';
  promptId?: string;
  promptTitle?: string;
  promptText: string;
  inputImages?: string[];
  hasTemporaryInput: boolean;
  provider: string;
  model: string;
  status: 'success' | 'error';
  outputImageUrl?: string;
  processingTime?: number;
  errorMessage?: string;
}
