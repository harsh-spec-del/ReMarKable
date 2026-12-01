'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Award, FileCheck, TrendingUp, Zap, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatsCard } from '@/components/ui/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

import { Avatar } from '@/components/ui/Avatar';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/lib/utils';
import { Achievement } from '@/types';
import Link from 'next/link';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [profileRes, statsRes, achRes] = await Promise.allSettled([
          api.getStudent(user!.id),
          api.getAnalyticsOverview(),
          api.getAchievements('limit=5'),
        ]);
        if (profileRes.status === 'fulfilled') setProfile(profileRes.value.data.student);
        if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
        if (achRes.status === 'fulfilled') setAchievements(achRes.value.data || []);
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <Card>
        <EmptyState
          icon={<Trophy className="h-8 w-8" />}
          title="Unable to load your profile"
          description="Please refresh the page or sign in again."
        />
      </Card>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1.5">
            Here&apos;s your performance overview
          </p>
        </div>
        <Link href="/student/achievements/new">
          <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-all shadow-sm">
            <Trophy className="h-4 w-4" />
            New Achievement
          </button>
        </Link>
      </div>

      {/* Profile & Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-1" padding="none">
          <div className="flex flex-col items-center text-center py-8 px-6">
            <Avatar src={user?.photo} name={profile.user?.name} size="xl" className="mb-4 ring-2 ring-gray-100 dark:ring-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight">{profile.user?.name}</h2>
            <p className="text-sm text-gray-400 mt-0.5">{profile.registerNumber}</p>
            <div className="flex items-center gap-2 mt-3">
              <Badge variant="default" size="sm">{profile.department?.shortName}</Badge>
              <Badge variant="default" size="sm">{profile.year}</Badge>
            </div>
            <div className="w-full mt-6 pt-5 border-t border-gray-100/80 dark:border-gray-800/80 grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{profile.rank || '-'}</p>
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-0.5">Rank</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{Number(profile.cgpa).toFixed(2)}</p>
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-0.5">CGPA</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            icon={<Trophy className="h-5 w-5" />}
            label="Total Points"
            value={profile.overallPoints}
            color="blue"
          />
          <StatsCard
            icon={<Award className="h-5 w-5" />}
            label="Achievements"
            value={profile._count?.achievements || 0}
            color="emerald"
          />
          <StatsCard
            icon={<Zap className="h-5 w-5" />}
            label="Badges Earned"
            value={profile._count?.studentBadges || 0}
            color="purple"
          />
        </div>
      </div>

      {/* Recent Achievements */}
      <Card padding="none">
        <CardHeader className="px-6 pt-6 pb-0">
          <CardTitle>Recent Achievements</CardTitle>
          <Link href="/student/achievements" className="text-sm font-medium text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300 transition-colors">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {achievements.length === 0 ? (
            <EmptyState
              icon={<Trophy className="h-8 w-8" />}
              title="No achievements yet"
              description="Submit your first achievement to start building your profile."
              action={
                <Link href="/student/achievements/new">
                  <button className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-all">
                    Submit Achievement
                  </button>
                </Link>
              }
            />
          ) : (
            <div className="pt-3 pb-2">
              {achievements.map((ach, i) => (
                <motion.div
                  key={ach.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={`/student/achievements/${ach.id}`}
                    className="flex items-center justify-between px-6 py-3.5 hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                    <div className={cn(
                      'h-9 w-9 rounded-lg flex items-center justify-center shrink-0',
                      ach.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' :
                      ach.status === 'REJECTED' ? 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400' :
                      'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                    )}>
                      <FileCheck className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{ach.title}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">{ach.organization} · {formatDate(ach.achievementDate)}</p>
                    </div>
</div>
                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      <Badge
                        variant={ach.status === 'APPROVED' ? 'success' : ach.status === 'REJECTED' ? 'error' : 'warning'}
                        size="sm"
                      >
                        {ach.status}
                      </Badge>
                      {ach.points > 0 && (
                        <span className={cn(
                          'text-sm font-semibold tabular-nums',
                          ach.status === 'APPROVED' ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'
                        )}>+{ach.points}</span>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
