'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCheck, Trophy, XCircle, AlertCircle, Award, MessageSquare, UserPlus } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Notification } from '@/types';
import Link from 'next/link';
import toast from 'react-hot-toast';

const iconMap: Record<string, React.ReactNode> = {
  ACHIEVEMENT_APPROVED: <Trophy className="h-5 w-5 text-emerald-500" />,
  ACHIEVEMENT_REJECTED: <XCircle className="h-5 w-5 text-red-500" />,
  ACHIEVEMENT_PENDING: <AlertCircle className="h-5 w-5 text-amber-500" />,
  TEACHER_REMARKS: <MessageSquare className="h-5 w-5 text-blue-400" />,
  NEW_RANK: <Award className="h-5 w-5 text-blue-400" />,
  BADGE_EARNED: <Trophy className="h-5 w-5 text-yellow-500" />,
};

export default function TeacherNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.getNotifications(`page=${page}&limit=20`);
      setNotifications(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setUnreadCount(res.unreadCount || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchNotifications(); }, [page]);

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(notifications.map((n) => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount(Math.max(0, unreadCount - 1));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Notifications</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={handleMarkAllRead}>
            Mark all read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : notifications.length === 0 ? (
        <Card>
          <EmptyState icon={<Bell className="h-8 w-8" />} title="No notifications" description="You're all caught up!" />
        </Card>
      ) : (
        <div className="space-y-1">
          {notifications.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <div
                className={`flex items-start gap-4 p-4 rounded-xl transition-colors cursor-pointer ${
                  !n.isRead ? 'bg-blue-50 dark:bg-blue-600/15' : 'hover:bg-gray-50 dark:hover:bg-gray-800/30'
                }`}
                onClick={() => !n.isRead && handleMarkRead(n.id)}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {iconMap[n.type] || <Bell className="h-5 w-5 text-gray-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-sm ${!n.isRead ? 'font-semibold text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-300'}`}>
                        {n.title}
                      </p>
                      {n.message && (
                        <p className="text-xs text-gray-400 mt-0.5">{n.message}</p>
                      )}
                    </div>
                    {!n.isRead && (
                      <div className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 mt-2" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <p className="text-xs text-gray-400">{formatDate(n.createdAt)}</p>
                    {n.link && (
                      <Link href={n.link} className="text-xs text-blue-400 dark:text-blue-400 font-medium hover:underline">
                        View details
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-6" />
        </div>
      )}
    </motion.div>
  );
}
