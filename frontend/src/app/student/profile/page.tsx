'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Award, Calendar, TrendingUp, BarChart3 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { AreaChartComponent } from '@/components/charts/AreaChart';
import { BarChartComponent } from '@/components/charts/BarChart';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate, formatPoints, categoryLabel } from '@/lib/utils';
import Link from 'next/link';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getStudent(user!.id);
        setProfile(res.data.student);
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

  const pointsData = profile.achievements
    ?.filter((a: any) => a.status === 'APPROVED')
    .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .reduce((acc: any[], ach: any) => {
      const month = formatDate(ach.createdAt).slice(0, 3);
      const last = acc[acc.length - 1];
      if (last && last.month === month) {
        last.points += ach.points;
      } else {
        acc.push({ month, points: ach.points });
      }
      return acc;
    }, []) || [];

  const categoryData = Object.entries(
    profile.achievements
      ?.filter((a: any) => a.status === 'APPROVED')
      .reduce((acc: Record<string, number>, ach: any) => {
        const cat = categoryLabel(ach.category);
        acc[cat] = (acc[cat] || 0) + ach.points;
        return acc;
      }, {}) || {}
  ).map(([name, points]) => ({ name, points }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Profile Header */}
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[#556B2F]" />
        <div className="relative pt-16 pb-6 px-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
            <Avatar src={user?.photo} name={profile.user?.name} size="xl" className="border-4 border-white dark:border-gray-900" />
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-bold text-white">{profile.user?.name}</h1>
              <p className="text-sm text-[#D4E6B1]">{profile.registerNumber} · {profile.department?.name}</p>
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start">
                <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">{profile.year}</Badge>
                {profile.section && <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">{profile.section}</Badge>}
                <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
                  CGPA: {Number(profile.cgpa).toFixed(2)}
                </Badge>
              </div>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{formatPoints(profile.overallPoints)}</p>
              <p className="text-xs text-[#D4E6B1]">Total Points</p>
            </div>
          </div>
          {/* Report Bug Button */}
          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6">
            <a
              href="mailto:harshstuffs@gmail.com?subject=Bug Report - ReMarKable&body=Describe the issue:%0A%0A%0A---%0AUser: {profile.user?.name} ({profile.registerNumber})%0ARole: Student%0ADate: {new Date().toLocaleString()}"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-xl border border-white/20 transition-colors backdrop-blur-sm"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              Report a Bug
            </a>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Points Timeline */}
        <Card>
          <CardHeader>
            <CardTitle><TrendingUp className="h-4 w-4 inline mr-2" />Points Over Time</CardTitle>
          </CardHeader>
          <div className="px-6 pb-6">
            {pointsData.length > 0 ? (
              <AreaChartComponent data={pointsData} dataKey="points" xKey="month" height={250} />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data yet</p>
            )}
          </div>
        </Card>

        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle><BarChart3 className="h-4 w-4 inline mr-2" />Points by Category</CardTitle>
          </CardHeader>
          <div className="px-6 pb-6">
            {categoryData.length > 0 ? (
              <BarChartComponent data={categoryData} dataKey="points" xKey="name" height={250} horizontal />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No approved achievements yet</p>
            )}
          </div>
        </Card>
      </div>

      {/* Achievement Timeline */}
      <Card>
        <CardHeader>
          <CardTitle><Calendar className="h-4 w-4 inline mr-2" />Achievement Timeline</CardTitle>
        </CardHeader>
        <div className="px-6 pb-6">
          {profile.achievements?.length > 0 ? (
            <div className="space-y-0">
              {profile.achievements.map((ach: any, i: number) => (
                <Link key={ach.id} href={`/student/achievements/${ach.id}`}>
                  <div className="flex gap-4 pb-6 relative group cursor-pointer">
                    {i < profile.achievements.length - 1 && (
                      <div className="absolute left-[17px] top-10 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />
                    )}
                    <div className="relative flex flex-col items-center">
                      <div className={`h-9 w-9 rounded-full flex items-center justify-center border-2 ${
                        ach.status === 'APPROVED'
                          ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-950/30 dark:border-emerald-600'
                          : ach.status === 'REJECTED'
                          ? 'bg-red-50 border-red-300 dark:bg-red-950/30 dark:border-red-600'
                          : 'bg-amber-50 border-amber-300 dark:bg-amber-950/30 dark:border-amber-600'
                      }`}>
                        <Trophy className={`h-4 w-4 ${
                          ach.status === 'APPROVED' ? 'text-emerald-600 dark:text-emerald-400' :
                          ach.status === 'REJECTED' ? 'text-red-600 dark:text-red-400' :
                          'text-amber-600 dark:text-amber-400'
                        }`} />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-400 dark:group-hover:text-blue-400 transition-colors">
                        {ach.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {ach.organization} · {formatDate(ach.achievementDate)}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge size="sm" variant="info">{categoryLabel(ach.category)}</Badge>
                        {ach.points > 0 && (
                          <span className="text-xs font-semibold text-blue-400 dark:text-blue-400">+{ach.points}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No achievements yet</p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
