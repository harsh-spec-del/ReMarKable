'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, Building2, BadgeCheck, Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/lib/utils';

export default function TeacherProfilePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getMe();
        setProfile(res.data.user);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [user]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const teacher = profile.teacherProfile;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Profile Header */}
      <Card className="relative overflow-hidden" padding="none">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600" />
        <div className="relative pt-16 pb-6 px-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
            <Avatar src={user?.photo} name={profile.name} size="xl" className="border-4 border-white dark:border-gray-900" />
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{profile.name}</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                {teacher?.department?.name || 'Teacher'}
              </p>
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start">
                <Badge>TEACHER</Badge>
                {teacher && <Badge variant="info">{teacher.employeeId}</Badge>}
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account Details */}
        <Card>
          <CardHeader>
            <CardTitle><BadgeCheck className="h-4 w-4 inline mr-2" />Account Details</CardTitle>
          </CardHeader>
          <div className="px-6 pb-6 space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-300">{profile.email}</span>
            </div>
            {profile.phone && (
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-300">{profile.phone}</span>
              </div>
            )}
            {teacher && (
              <div className="flex items-center gap-3 text-sm">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600 dark:text-gray-300">{teacher.department?.name}</span>
              </div>
            )}
          </div>
        </Card>

        {/* Membership */}
        <Card>
          <CardHeader>
            <CardTitle><Calendar className="h-4 w-4 inline mr-2" />Membership</CardTitle>
          </CardHeader>
          <div className="px-6 pb-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">Member since</p>
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-1">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
