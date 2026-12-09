import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { User } from '@/lib/types/user.types';
import { Device } from '@/lib/types/device.types';
import { getAllUsers, getRegularUsers } from './user.service';
import { getAllDevices } from './device.service';
import { getUserNotificationPreferences } from './user-settings.service';

export type UserSelectionStatus = 'valid' | 'inactive' | 'opted_out' | 'no_device';

export interface SelectableUser extends User {
    selectionStatus: UserSelectionStatus;
    statusReason?: string;
    isActiveOnDevice: boolean;
    hasDevice: boolean;
    preferencesEnabled: boolean;
}

/**
 * Fetch and analyze users for notification targeting
 * @param notificationType The type of notification to check preferences for
 */
export async function getSelectableUsers(
    notificationType: 'imageGeneration' | 'contentUpdate'
): Promise<SelectableUser[]> {
    try {
        // 1. Fetch users and devices in parallel
        const [users, devices] = await Promise.all([
            getRegularUsers(),
            getAllDevices(),
        ]);

        // 2. Map users to their devices and check login status
        const selectableUsers: SelectableUser[] = users.map((user) => {
            // Find devices associated with this user
            const userDevices = devices.filter((d) => d.accountIds?.includes(user.id));
            const hasDevice = userDevices.length > 0;

            // Check if user is the active account on any of their devices
            // ACTIVE = device.lastLoginAt matches user's specific account.lastLoginAt on that device
            let isActiveOnDevice = false;
            if (hasDevice) {
                isActiveOnDevice = userDevices.some((device) => {
                    const account = device.accounts?.find((acc) => acc.userId === user.id);
                    if (!account) return false;

                    const deviceLoginTime = device.lastLoginAt?.toMillis?.() || 0;
                    const accountLoginTime = account.lastLoginAt?.toMillis?.() || 0;

                    // Match timestamps exactly as requested
                    return deviceLoginTime === accountLoginTime && deviceLoginTime !== 0;
                });
            }

            // 3. Check notification preferences (OPTIMIZED: Read directly from user object)
            // Default to true if preferences are missing
            const preferences = user.notificationPreferences || { imageGeneration: true, contentUpdate: true };
            const preferencesEnabled = preferences[notificationType] !== false;

            // 4. Determine selection status and reason (PRIORITY BASED)
            let selectionStatus: UserSelectionStatus = 'valid';
            let statusReason = '';

            if (!preferencesEnabled) {
                selectionStatus = 'opted_out';
                statusReason = 'User has disabled these notifications';
            } else if (!hasDevice) {
                selectionStatus = 'no_device';
                statusReason = 'No registered devices found';
            } else if (!isActiveOnDevice) {
                selectionStatus = 'inactive';
                statusReason = 'Not the most recent logged-in user on any device';
            } else {
                selectionStatus = 'valid';
                statusReason = 'Valid recipient with active device';
            }

            return {
                ...user,
                selectionStatus,
                statusReason,
                isActiveOnDevice,
                hasDevice,
                preferencesEnabled,
            };
        });

        return selectableUsers;
    } catch (error) {
        console.error('Error fetching selectable users:', error);
        throw error;
    }
}
