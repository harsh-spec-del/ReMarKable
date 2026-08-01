'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, GraduationCap, Settings, Activity } from 'lucide-react';
import { StatsCard } from '@/components/ui/StatsCard';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { AreaChartComponent } from '@/components/charts/AreaChart';
import { BarChartComponent } from '@/components/charts/BarChart';

export default function AdminDashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [byDept, setByDept] = useState<any[]>([]);
  const [distribution, setDistribution] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const overviewRes = await api.getAnalyticsOverview();
        const deptRes = await api.getByDepartment();
        const distRes = await api.getDistribution();
        setOverview(overviewRes.data);
        setByDept(deptRes.data.departments || []);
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

  const deptData = byDept.map((d: any) => ({ name: d.shortName, students: d.studentCount }));

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1.5">System overview and management</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard icon={<Users className="h-5 w-5" />} label="Total Students" value={overview?.totalStudents || 0} color="blue" />
        <StatsCard icon={<Activity className="h-5 w-5" />} label="Achievements" value={overview?.totalAchievements || 0} color="emerald" />
        <StatsCard icon={<GraduationCap className="h-5 w-5" />} label="Avg CGPA" value={overview?.averageCgpa || 0} suffix="/10" color="purple" />
        <StatsCard icon={<Shield className="h-5 w-5" />} label="Pending" value={overview?.pendingVerifications || 0} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="none">
          <div className="px-6 pt-6 pb-4">
            <CardTitle>Students by Department</CardTitle>
          </div>
          <div className="px-6 pb-6">
            {deptData.length > 0 ? (
              <BarChartComponent data={deptData} dataKey="students" xKey="name" height={280} color="#4F8F72" />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data</p>
            )}
          </div>
        </Card>
        <Card padding="none">
          <div className="px-6 pt-6 pb-4">
            <CardTitle>Department Average CGPA</CardTitle>
          </div>
          <div className="px-6 pb-6">
            {byDept.length > 0 ? (
              <BarChartComponent data={byDept.map((d: any) => ({ name: d.shortName, cgpa: parseFloat(d.averageCgpa) }))} dataKey="cgpa" xKey="name" height={280} color="#5C9A7E" />
            ) : (
              <p className="text-sm text-gray-400 text-center py-8">No data</p>
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
