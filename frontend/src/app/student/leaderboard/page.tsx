'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Award, Crown, GraduationCap, Dumbbell } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Select } from '@/components/ui/Select';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { api } from '@/lib/api';
import { formatPoints } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

const departmentsPlaceholder = [
  { value: '', label: 'All Departments' },
];

const years = [
  { value: '', label: 'All Years' },
  { value: 'FIRST', label: 'First Year' },
  { value: 'SECOND', label: 'Second Year' },
  { value: 'THIRD', label: 'Third Year' },
  { value: 'FOURTH', label: 'Fourth Year' },
];

const categoryTabs = [
  { id: '', label: 'Overall Performer', icon: <Crown className="h-4 w-4" /> },
  { id: 'ACADEMIC', label: 'Academics', icon: <GraduationCap className="h-4 w-4" /> },
  { id: 'SPORTS', label: 'Sports', icon: <Dumbbell className="h-4 w-4" /> },
];

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [podium, setPodium] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [categoryType, setCategoryType] = useState('');
  const [departments, setDepartments] = useState(departmentsPlaceholder);

  useEffect(() => {
    api
      .getDepartments()
      .then((res: any) => {
        const list = res?.data?.departments || [];
        setDepartments([
          departmentsPlaceholder[0],
          ...list.map((d: any) => ({ value: d.id, label: d.name })),
        ]);
      })
      .catch(() => {});
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterDept) params.set('departmentId', filterDept);
      if (filterYear) params.set('year', filterYear);
      if (categoryType) params.set('categoryType', categoryType);

      const [top3Res, listRes] = await Promise.all([
        api.getTop3(params.toString()),
        api.getLeaderboard(params.toString()),
      ]);
      setPodium(top3Res.data.podium || []);
      setStudents(listRes.data.students || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterDept, filterYear, categoryType]);

  const activeTab = categoryTabs.find((t) => t.id === categoryType) || categoryTabs[0];
  const podiumColors = ['from-blue-400 to-blue-600', 'from-blue-100 to-blue-400', 'from-blue-100 to-blue-400'];
  const podiumIcons = [Crown, Medal, Award];
  const podiumHeights = ['h-40', 'h-32', 'h-24'];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Leaderboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {activeTab.id === 'ACADEMIC' ? 'Top performers in academics' : activeTab.id === 'SPORTS' ? 'Top performers in sports' : 'Top performing students overall'}
          </p>
        </div>
        <div className="flex gap-3">
          <Select options={departments} value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="w-32" />
          <Select options={years} value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="w-32" />
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl w-fit">
        {categoryTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setCategoryType(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
              categoryType === t.id
                ? 'bg-white dark:bg-[#27272a] text-gray-900 dark:text-gray-100 shadow-apple-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Podium */}
      {!isLoading && podium.length > 0 && (
        <div className="flex items-end justify-center gap-4 pt-8">
          {podium.map((student, i) => {
            const order = i === 0 ? 1 : i === 1 ? 0 : 2;
            return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15, type: 'spring', stiffness: 200 }}
                className={`flex flex-col items-center ${order === 1 ? 'order-2' : order === 0 ? 'order-1' : 'order-3'}`}
              >
                <div className="relative mb-4">
                  <Avatar src={student.photo} name={student.name} size={order === 1 ? 'xl' : 'lg'} />
                  <div className={`absolute -top-2 -right-2 h-8 w-8 rounded-full bg-gradient-to-br ${podiumColors[i]} flex items-center justify-center shadow-lg`}>
                    {React.createElement(podiumIcons[i] || Award, { className: 'h-4 w-4 text-white' })}
                  </div>
                </div>
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100 text-center">{student.name}</p>
                <p className="text-xs text-gray-400 mb-1">{student.department}</p>
                <p className="text-lg font-bold text-blue-400 dark:text-blue-400">{formatPoints(student.points)} pts</p>
                <div className={`w-24 ${podiumHeights[i]} rounded-t-2xl mt-4 bg-gradient-to-t ${podiumColors[i]} opacity-20`} />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Leaderboard List */}
      <Card>
        <CardHeader>
          <CardTitle>{activeTab.label} Rankings</CardTitle>
        </CardHeader>
        {isLoading ? (
          <div className="px-6 pb-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : students.length === 0 ? (
          <div className="px-6 pb-6">
            <EmptyState icon={<Trophy className="h-8 w-8" />} title="No students found" description="Try adjusting the filters." />
          </div>
        ) : (
          <div className="px-6 pb-6 space-y-1">
            {students.map((student, i) => (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <span className={`w-8 text-center text-sm font-bold ${i < 3 ? 'text-blue-400 dark:text-blue-400' : 'text-gray-400'}`}>
                    #{i + 1}
                  </span>
                  <Avatar src={student.user?.photo} name={student.user?.name} size="sm" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{student.user?.name}</p>
                    <p className="text-xs text-gray-400">{student.registerNumber} · {student.department?.shortName} · {student.year}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    {student.studentBadges?.slice(0, 3).map((sb: any) => (
                      <span key={sb.badgeId} className="text-xs">🏅</span>
                    ))}
                  </div>
                  <span className="text-sm font-bold text-blue-400 dark:text-blue-400">{formatPoints(student.points)}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
