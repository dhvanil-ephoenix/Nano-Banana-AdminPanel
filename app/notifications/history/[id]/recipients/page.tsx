'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { getNotificationHistoryById, getNotificationRecipients } from '@/lib/services/notification-history.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { NotificationHistory, NotificationRecipient } from '@/lib/types/notification-history.types';
import { User } from '@/lib/types/user.types';
import NotificationHeader from '@/components/notifications/recipients/NotificationHeader';
import NotificationInfoGrid from '@/components/notifications/recipients/NotificationInfoGrid';
import NotificationMessageSection from '@/components/notifications/recipients/NotificationMessageSection';
import RecipientsTable from '@/components/notifications/recipients/RecipientsTable';
import { useTestModeFilter } from '@/lib/hooks/useTestModeFilter';

export default function NotificationRecipientsPage() {
  const router = useRouter();
  const params = useParams();
  const notificationId = params.id as string;
  const { isTestMode, filterTestUsers } = useTestModeFilter();

  const [notification, setNotification] = useState<NotificationHistory | null>(null);
  const [recipients, setRecipients] = useState<NotificationRecipient[]>([]);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (notificationId) {
      loadData();
    }
  }, [notificationId, isTestMode]);

  useEffect(() => {
    if (notification) {
      fetchUsers();
    }
  }, [notification]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [notificationData, recipientsData] = await Promise.all([
        getNotificationHistoryById(notificationId),
        getNotificationRecipients(notificationId),
      ]);
      
      setNotification(notificationData);
      setRecipients(filterTestUsers(recipientsData, (r) => r.userId));
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load recipients');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (!notification) return;
    
    try {
      const userIds = [notification.sentBy];
      const users = await getUsersByIds(userIds);
      const userMap = users.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>);
      
      setUserCache(userMap);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleBack = () => {
    router.push('/notifications/history');
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error || !notification) {
    return (
      <AdminLayout>
        <div className="w-full">
          <Breadcrumbs 
            items={[
              { label: 'Notifications', href: '/notifications' },
              { label: 'History', href: '/notifications/history' },
              { label: 'Recipients' }
            ]} 
          />
          <div className="bg-secondary/10 border border-secondary rounded-lg p-4 mt-6">
            <div className="flex items-center gap-2">
              <Icons.alert size={20} className="text-secondary" />
              <p className="text-secondary font-body">{error || 'Notification not found'}</p>
            </div>
          </div>
          <button
            onClick={handleBack}
            className="mt-4 flex items-center gap-2 px-6 py-3 bg-background text-primary rounded-lg font-semibold hover:bg-primary/5 transition-all border border-primary/10"
          >
            <Icons.arrowLeft size={20} />
            <span>Back to History</span>
          </button>
        </div>
      </AdminLayout>
    );
  }

  const sentByUser = userCache[notification.sentBy] || null;

  return (
    <AdminLayout>
      <div className="w-full">
        {/* Breadcrumbs */}
        <Breadcrumbs 
          items={[
            { label: 'Notifications', href: '/notifications' },
            { label: 'History', href: '/notifications/history' },
            { label: 'Recipients' }
          ]} 
        />

        {/* Page Header */}
        <div className="mb-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to History</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Notification Recipients
          </h1>
          <p className="text-secondary mt-2 font-body">
            View who received this notification
          </p>
        </div>

        {/* Notification Details Card */}
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          {/* Notification Header Section */}
          <NotificationHeader notification={notification} />

          {/* Detailed Information Section */}
          <div className="p-8">
            <h3 className="text-xl font-bold text-primary font-heading mb-6">
              Notification Information
            </h3>
            
            <NotificationInfoGrid
              notification={notification}
              sentByUser={sentByUser}
              recipientsCount={recipients.length}
            />

            <div className="mt-6">
              <NotificationMessageSection notification={notification} />
            </div>
          </div>
        </div>

        {/* Recipients Section */}
        <div className="mt-6">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-primary font-heading">
              Recipients List
            </h2>
            <p className="text-secondary mt-1 font-body">
              Devices and users who received this notification
            </p>
          </div>
          <RecipientsTable 
            recipients={recipients}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
