'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';
import Breadcrumbs from '@/components/Breadcrumbs';
import { Icons } from '@/config/icons';
import { useAuth } from '@/lib/hooks/useAuth';
import { getAllNotificationHistory, getNotificationStatistics } from '@/lib/services/notification-history.service';
import { getUsersByIds } from '@/lib/services/user.service';
import { NotificationHistory } from '@/lib/types/notification-history.types';
import { User } from '@/lib/types/user.types';
import { formatTimestamp } from '@/lib/utils/format.utils';
import UserCell from '@/components/templates/list/UserCell';

export default function NotificationHistoryPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [history, setHistory] = useState<NotificationHistory[]>([]);
  const [userCache, setUserCache] = useState<Record<string, User>>({});
  const [statistics, setStatistics] = useState({
    totalSent: 0,
    totalSuccess: 0,
    totalFailed: 0,
    successRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
    loadStatistics();
  }, []);

  useEffect(() => {
    if (history.length > 0) {
      fetchAllUsers();
    }
  }, [history]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await getAllNotificationHistory(100);
      setHistory(data);
    } catch (err) {
      console.error('Error loading history:', err);
      setError('Failed to load notification history');
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      const stats = await getNotificationStatistics();
      setStatistics(stats);
    } catch (err) {
      console.error('Error loading statistics:', err);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const uniqueUserIds = [
        ...new Set(history.map(h => h.sentBy))
      ];
      
      const users = await getUsersByIds(uniqueUserIds);
      const userMap = users.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>);
      
      setUserCache(userMap);
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  };

  const handleViewRecipients = (notificationId: string) => {
    router.push(`/notifications/history/${notificationId}/recipients`);
  };

  const handleBack = () => {
    router.push('/notifications');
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

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Breadcrumbs */}
        <Breadcrumbs 
          items={[
            { label: 'Notifications', href: '/notifications' },
            { label: 'History' }
          ]} 
        />

        {/* Page Header */}
        <div>
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-secondary hover:text-primary mb-4 transition-colors"
          >
            <Icons.arrowLeft size={20} />
            <span className="font-body text-sm">Back to Notifications</span>
          </button>
          <h1 className="text-4xl font-bold text-primary font-heading">
            Notification History
          </h1>
          <p className="text-secondary mt-2 font-body">
            View all sent notifications and their delivery status
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg border border-primary/10 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Icons.send size={20} className="text-blue-600" />
              </div>
              <p className="text-sm text-secondary font-body">Total Sent</p>
            </div>
            <p className="text-2xl font-bold text-primary font-heading">{statistics.totalSent}</p>
          </div>

          <div className="bg-white rounded-lg border border-primary/10 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Icons.check size={20} className="text-green-600" />
              </div>
              <p className="text-sm text-secondary font-body">Successful</p>
            </div>
            <p className="text-2xl font-bold text-primary font-heading">{statistics.totalSuccess}</p>
          </div>

          <div className="bg-white rounded-lg border border-primary/10 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Icons.alert size={20} className="text-red-600" />
              </div>
              <p className="text-sm text-secondary font-body">Failed</p>
            </div>
            <p className="text-2xl font-bold text-primary font-heading">{statistics.totalFailed}</p>
          </div>

          <div className="bg-white rounded-lg border border-primary/10 p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
                <Icons.trending size={20} className="text-accent" />
              </div>
              <p className="text-sm text-secondary font-body">Success Rate</p>
            </div>
            <p className="text-2xl font-bold text-primary font-heading">{statistics.successRate}%</p>
          </div>
        </div>

        {/* History Table */}
        <div className="bg-white rounded-lg border border-primary/10 overflow-hidden">
          {error && (
            <div className="p-4 bg-red-50 border-b border-red-200">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {history.length === 0 ? (
            <div className="p-12 text-center">
              <Icons.bell size={48} className="text-secondary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-primary mb-2">No History Yet</h3>
              <p className="text-secondary mb-4">
                Notification history will appear here after you send notifications
              </p>
              <button
                onClick={handleBack}
                className="px-6 py-3 bg-accent text-primary rounded-lg font-semibold hover:bg-accent/90 transition-all"
              >
                Send Your First Notification
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background border-b border-primary/10">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                      Template
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                      Title
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                      Sent By
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-primary font-body">
                      Sent At
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                      Target
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                      Success
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                      Failed
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                      Rate
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-primary font-body">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item, index) => {
                    const successRate = item.targetCount > 0 
                      ? Math.round((item.successCount / item.targetCount) * 100) 
                      : 0;
                    
                    const sentByUser = userCache[item.sentBy];

                    return (
                      <tr 
                        key={item.id} 
                        className={`border-b border-primary/10 hover:bg-background/50 transition-colors ${
                          index % 2 === 0 ? 'bg-white' : 'bg-background/30'
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-primary">{item.templateName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-primary font-medium">{item.title}</p>
                          <p className="text-xs text-secondary mt-1 line-clamp-1">{item.body}</p>
                        </td>
                        <td className="px-6 py-4">
                          <UserCell
                            user={sentByUser || null}
                            email={sentByUser ? sentByUser.email : 'Unknown User'}
                          />
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-primary">
                            {formatTimestamp(item.sentAt)}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                            {item.targetCount}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                            {item.successCount}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                            {item.failureCount}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center justify-center px-2.5 py-1 text-xs font-medium rounded-full ${
                            successRate >= 90 ? 'bg-green-100 text-green-700' :
                            successRate >= 70 ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {successRate}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewRecipients(item.id)}
                              className="p-2 text-white bg-accent hover:bg-accent/90 rounded-md transition-all cursor-pointer"
                              title="View Recipients"
                            >
                              <Icons.eye size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
