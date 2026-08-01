'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Trophy, Plus, Filter } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate, formatPoints, categoryLabel } from '@/lib/utils';
import { Achievement } from '@/types';
import Link from 'next/link';
import { Select } from '@/components/ui/Select';

const tabs = [
  { id: 'all', label: 'All' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
];

export default function AchievementsPage() {
  const router = useRouter();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchAchievements = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeTab !== 'all') params.set('status', activeTab);
      params.set('page', page.toString());
      params.set('limit', '10');

      const res = await api.getAchievements(params.toString());
      setAchievements(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, [activeTab, page]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Achievements</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total submissions</p>
        </div>
        <Link href="/student/achievements/new">
          <Button leftIcon={<Plus className="h-4 w-4" />}>
            New Achievement
          </Button>
        </Link>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={(t) => { setActiveTab(t); setPage(1); }} />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : achievements.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Trophy className="h-8 w-8" />}
            title="No achievements found"
            description={activeTab === 'all' ? 'Submit your first achievement to get started.' : `No ${activeTab.toLowerCase()} achievements.`}
            action={
              <Link href="/student/achievements/new">
                <Button leftIcon={<Plus className="h-4 w-4" />}>Submit Achievement</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {achievements.map((ach, i) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card
                hover
                onClick={() => router.push(`/student/achievements/${ach.id}`)}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{ach.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {ach.organization} · {formatDate(ach.achievementDate)}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge variant="info" size="sm">{categoryLabel(ach.category)}</Badge>
                      <Badge
                        size="sm"
                        variant={ach.status === 'APPROVED' ? 'success' : ach.status === 'REJECTED' ? 'error' : 'warning'}
                      >
                        {ach.status}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {ach.points > 0 && (
                    <p className="text-lg font-bold text-blue-400 dark:text-blue-400">+{formatPoints(ach.points)}</p>
                  )}
                  <p className="text-xs text-gray-400">{ach.files?.length || 0} file{(ach.files?.length || 0) !== 1 ? 's' : ''}</p>
                </div>
              </Card>
            </motion.div>
          ))}
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </motion.div>
  );
}
