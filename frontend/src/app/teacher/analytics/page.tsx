'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Users, BarChart3, TrendingUp, Award, Target, GraduationCap, Activity } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatsCard } from '@/components/ui/StatsCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { AreaChartComponent } from '@/components/charts/AreaChart';
import { BarChartComponent } from '@/components/charts/BarChart';
import { PieChartComponent } from '@/components/charts/PieChart';
import { api } from '@/lib/api';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<any>(null);
  const [topStudents, setTopStudents] = useState<any[]>([]);
  const [byDept, setByDept] = useState<any[]>([]);
  const [byYear, setByYear] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [overviewRes, topRes, deptRes, yearRes, distRes, statsRes] = await Promise.all([
          api.getAnalyticsOverview(),
          api.getTopStudents('limit=10'),
          api.getByDepartment(),
          api.getByYear(),
          api.getDistribution(),
          api.getStats(),
        ]);
        setOverview(overviewRes.data);
        setTopStudents(topRes.data.students || []);
        setByDept(deptRes.data.departments || []);
        setByYear(yearRes.data.years || []);
        setDistribution(distRes.data);
        setStats(statsRes.data);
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  const monthlyData = distribution?.monthlyTrend || [];
  const deptAvgData = byDept.map((d: any) => ({ name: d.shortName, avg: parseFloat(d.averageCgpa), total: d.totalPoints }));
  const yearData = byYear.map((y: any) => ({ name: y.year.charAt(0) + y.year.slice(1).toLowerCase(), avg: parseFloat(y.averageCgpa), students: y.studentCount }));
  const statusPie = distribution?.statusDistribution?.map((s: any) => ({ name: s.status, value: s._count })) || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Analytics</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Comprehensive performance insights</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={<Users className="h-5 w-5" />} label="Total Students" value={overview?.totalStudents || 0} color="blue" />
        <StatsCard icon={<Activity className="h-5 w-5" />} label="Achievements" value={overview?.totalAchievements || 0} color="emerald" />
        <StatsCard icon={<TrendingUp className="h-5 w-5" />} label="Avg CGPA" value={overview?.averageCgpa || 0} suffix="/10" color="purple" />
        <StatsCard icon={<Award className="h-5 w-5" />} label="Badges Awarded" value={overview?.totalBadgesAwarded || 0} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card>
          <CardHeader><CardTitle><TrendingUp className="h-4 w-4 inline mr-2" />Monthly Achievement Trend</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            {monthlyData.length > 0 ? (
              <AreaChartComponent data={monthlyData} dataKey="count" xKey="month" height={280} color="#4F8F72" />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data available</p>
            )}
          </div>
        </Card>

        {/* Status Distribution */}
        <Card>
          <CardHeader><CardTitle><BarChart3 className="h-4 w-4 inline mr-2" />Achievement Status</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            {statusPie.length > 0 ? (
              <PieChartComponent data={statusPie} height={280} />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data</p>
            )}
          </div>
        </Card>

        {/* Department Averages */}
        <Card>
          <CardHeader><CardTitle><GraduationCap className="h-4 w-4 inline mr-2" />Department Average CGPA</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            {deptAvgData.length > 0 ? (
              <BarChartComponent data={deptAvgData} dataKey="avg" xKey="name" height={280} color="#4F8F72" />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data</p>
            )}
          </div>
        </Card>

        {/* Year-wise */}
        <Card>
          <CardHeader><CardTitle><Users className="h-4 w-4 inline mr-2" />Year-wise Performance</CardTitle></CardHeader>
          <div className="px-6 pb-6">
            {yearData.length > 0 ? (
              <BarChartComponent data={yearData} dataKey="avg" xKey="name" height={280} color="#5C9A7E" />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data</p>
            )}
          </div>
        </Card>
      </div>

      {/* Top Students */}
      <Card>
        <CardHeader><CardTitle><Trophy className="h-4 w-4 inline mr-2" />Top 10 Students Overall</CardTitle></CardHeader>
        <div className="px-6 pb-6">
          {topStudents.length > 0 ? (
            <div className="space-y-1">
              {topStudents.map((s: any, i: number) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <div className="flex items-center gap-4">
                    <span className={`w-8 text-sm font-bold ${i < 3 ? 'text-blue-400 dark:text-blue-400' : 'text-gray-400'}`}>#{i + 1}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{s.user?.name}</p>
                      <p className="text-xs text-gray-400">{s.department?.name} · {s.year}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="info" size="sm">{s._count?.achievements || 0} achievements</Badge>
                    <span className="text-sm font-bold text-blue-400 dark:text-blue-400">{s.overallPoints} pts</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No data available</p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
