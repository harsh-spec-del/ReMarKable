'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileCheck, Clock, CheckCircle, XCircle, Users, BarChart3 } from 'lucide-react';
import { StatsCard } from '@/components/ui/StatsCard';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate, formatPoints } from '@/lib/utils';
import { AreaChartComponent } from '@/components/charts/AreaChart';
import { PieChartComponent } from '@/components/charts/PieChart';
import Link from 'next/link';

export default function TeacherDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, pendingRes, distRes] = await Promise.all([
          api.getAnalyticsOverview(),
          api.getPendingVerifications('limit=5'),
          api.getDistribution(),
        ]);
        setStats(statsRes.data);
        setPending(pendingRes.data || []);
        setDistribution(distRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonCard />
      </div>
    );
  }

  const pieData = distribution?.statusDistribution?.map((s: any) => ({
    name: s.status,
    value: s._count,
  })) || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Teacher Dashboard</h1>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1.5">Monitor and verify student achievements</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={<Clock className="h-5 w-5" />} label="Pending" value={stats?.pendingVerifications || 0} color="amber" />
        <StatsCard icon={<CheckCircle className="h-5 w-5" />} label="Total Students" value={stats?.totalStudents || 0} color="blue" />
        <StatsCard icon={<FileCheck className="h-5 w-5" />} label="Total Achievements" value={stats?.totalAchievements || 0} color="emerald" />
        <StatsCard icon={<BarChart3 className="h-5 w-5" />} label="Badges Awarded" value={stats?.totalBadgesAwarded || 0} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Verifications */}
        <Card className="lg:col-span-2" padding="none">
          <CardHeader className="px-6 pt-6 pb-0">
            <CardTitle>Pending Verifications</CardTitle>
            <Link href="/teacher/verifications" className="text-sm font-medium text-gray-400 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300 transition-colors">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle className="h-8 w-8 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                <p className="text-sm text-gray-400">All caught up! No pending verifications.</p>
              </div>
            ) : (
              <div className="pt-3 pb-2">
                {pending.map((ach, i) => (
                  <Link key={ach.id} href={`/teacher/verifications/${ach.id}`}>
                    <div className="flex items-center justify-between px-6 py-3.5 hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center shrink-0">
                          <Clock className="h-4 w-4 text-amber-500" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{ach.title}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">{ach.student?.user?.name} · {ach.organization}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <Badge variant="warning" size="sm">Pending</Badge>
                        <span className="text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap">{formatDate(ach.createdAt)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <div className="pt-2">
                <PieChartComponent data={pieData} height={220} innerRadius={50} />
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data</p>
            )}
            <div className="flex justify-center gap-4 mt-1">
              {pieData.map((d: any) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <div className={`h-2 w-2 rounded-full ${
                    d.name === 'APPROVED' ? 'bg-emerald-500' :
                    d.name === 'REJECTED' ? 'bg-red-400' : 'bg-amber-400'
                  }`} />
                  <span className="text-xs text-gray-400 capitalize">{d.name.toLowerCase()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
