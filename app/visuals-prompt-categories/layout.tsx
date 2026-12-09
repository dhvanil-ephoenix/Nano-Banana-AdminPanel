import { VisualsProvider } from '@/lib/contexts/VisualsContext';

/**
 * Scoped layout for the /visuals-prompt-categories route.
 * Mounts VisualsProvider ONLY within this route segment, so Firestore reads
 * for visualization data don't happen on every app load — only when the user
 * visits this page.
 */
export default function VisualsLayout({ children }: { children: React.ReactNode }) {
  return <VisualsProvider>{children}</VisualsProvider>;
}
