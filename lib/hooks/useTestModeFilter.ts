import { useCallback } from 'react';
import { useTestModeContext } from '@/lib/contexts/TestModeContext';

/**
 * Filters user-linked records by test-user membership.
 * When Test Mode is on, data passes through unchanged.
 * When Test Mode is off, records whose userId belongs to a test user are excluded.
 */
export function useTestModeFilter() {
  const { isTestMode, testUserIds, isLoadingTestUserIds } = useTestModeContext();

  const filterTestUsers = useCallback(
    <T,>(items: T[], getUserId: (item: T) => string | null | undefined): T[] => {
      if (isTestMode) return items;
      return items.filter((item) => {
        const uid = getUserId(item);
        return !uid || !testUserIds.has(uid);
      });
    },
    [isTestMode, testUserIds]
  );

  return { isTestMode, testUserIds, isLoadingTestUserIds, filterTestUsers };
}
