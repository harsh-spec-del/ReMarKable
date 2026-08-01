'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, XCircle, Filter } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate, categoryLabel } from '@/lib/utils';
import { Achievement } from '@/types';

const tabs = [
  { id: 'PENDING', label: 'Pending', icon: <Clock className="h-4 w-4" /> },
  { id: 'APPROVED', label: 'Approved', icon: <CheckCircle className="h-4 w-4" /> },
  { id: 'REJECTED', label: 'Rejected', icon: <XCircle className="h-4 w-4" /> },
];

export default function VerificationsPage() {
  const router = useRouter();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('PENDING');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeTab === 'PENDING') {
        const res = await api.getPendingVerifications(`page=${page}&limit=15`);
        setAchievements(res.data || []);
        setTotalPages(res.pagination?.totalPages || 1);
        setTotal(res.pagination?.total || 0);
      } else {
        const res = await api.getAchievements(`status=${activeTab}&page=${page}&limit=15`);
        setAchievements(res.data || []);
        setTotalPages(res.pagination?.totalPages || 1);
        setTotal(res.pagination?.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [activeTab, page]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Verifications</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} submissions</p>
      </div>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={(t) => { setActiveTab(t); setPage(1); }} />

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : achievements.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CheckCircle className="h-8 w-8" />}
            title="No submissions found"
            description={`No ${activeTab.toLowerCase()} submissions at the moment.`}
          />
        </Card>
      ) : (
        <div className="space-y-2">
          {achievements.map((ach, i) => (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <Card hover onClick={() => router.push(`/teacher/verifications/${ach.id}`)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{ach.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {ach.student?.user?.name} · {ach.student?.department?.shortName} · {ach.organization}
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
                    <p className="text-xs text-gray-400">{formatDate(ach.createdAt)}</p>
                    <p className="text-xs text-gray-400 mt-1">{ach.files?.length || 0} file{(ach.files?.length || 0) !== 1 ? 's' : ''}</p>
                  </div>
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
