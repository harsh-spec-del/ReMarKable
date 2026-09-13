'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Users, Search, Download } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { StudentProfile } from '@/types';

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

export default function StudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterYear, setFilterYear] = useState('');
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

  const handleDownloadReport = async () => {
    try {
      const res = await api.downloadAssignedStudentsReport();
      const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `assigned-students-report-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error(err);
      alert('Failed to download report');
    }
  };

  const fetchStudents = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (filterDept) params.set('departmentId', filterDept);
      if (filterYear) params.set('year', filterYear);
      params.set('page', page.toString());
      params.set('limit', '15');

      const res = await api.getStudents(params.toString());
      setStudents(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
      setTotal(res.pagination?.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, [page, filterDept, filterYear, search]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Students</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{total} total students</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or register number..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-[#27272a] focus:outline-none focus:ring-2 focus:ring-blue-400/20"
          />
        </div>
        <Select options={departments} value={filterDept} onChange={(e) => { setFilterDept(e.target.value); setPage(1); }} className="w-40" />
        <Select options={years} value={filterYear} onChange={(e) => { setFilterYear(e.target.value); setPage(1); }} className="w-36" />
        <button
          onClick={handleDownloadReport}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          Download Report
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
        </div>
      ) : students.length === 0 ? (
        <Card>
          <EmptyState icon={<Users className="h-8 w-8" />} title="No students found" description="Try adjusting the filters." />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
              >
                <Card hover onClick={() => router.push(`/teacher/students/${s.id}`)}>
                  <div className="flex items-center gap-4">
                    <Avatar src={s.user?.photo} name={s.user?.name} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{s.user?.name}</p>
                      <p className="text-xs text-gray-400">{s.registerNumber}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="info" size="sm">{s.department?.shortName}</Badge>
                        <Badge size="sm">{s.year}</Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-blue-400 dark:text-blue-400">{s.overallPoints}</p>
                      <p className="text-xs text-gray-400">Rank #{s.rank || '-'}</p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </motion.div>
  );
}
