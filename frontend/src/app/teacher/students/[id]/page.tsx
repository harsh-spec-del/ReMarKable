'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, Award, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate, categoryLabel } from '@/lib/utils';
import Link from 'next/link';

export default function TeacherStudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getStudent(params.id as string);
        setProfile(res.data.student);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 space-y-4">
        <p className="text-gray-500 dark:text-gray-400">Student not found.</p>
        <button
          onClick={() => router.push('/teacher/students')}
          className="inline-flex items-center gap-2 text-sm text-blue-500 hover:text-blue-600 font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to students
        </button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <Card className="relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        <div className="relative pt-16 pb-6 px-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
            <Avatar src={profile.user?.photo} name={profile.user?.name} size="xl" className="border-4 border-white dark:border-gray-900" />
            <div className="text-center sm:text-left flex-1">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{profile.user?.name}</h1>
              <p className="text-sm text-gray-500">{profile.registerNumber} · {profile.department?.name}</p>
              <div className="flex items-center gap-2 mt-2 justify-center sm:justify-start">
                <Badge>{profile.year}</Badge>
                {profile.section && <Badge variant="info">{profile.section}</Badge>}
                <Badge variant={Number(profile.cgpa) >= 9 ? 'success' : 'default'}>CGPA: {Number(profile.cgpa).toFixed(2)}</Badge>
              </div>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-blue-400 dark:text-blue-400">{profile.overallPoints}</p>
              <p className="text-xs text-gray-400">Points</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle><Trophy className="h-4 w-4 inline mr-2" />Achievements</CardTitle></CardHeader>
          <div className="px-6 pb-6 text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{profile._count?.achievements || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Total submissions</p>
          </div>
        </Card>
        <Card>
          <CardHeader><CardTitle><Award className="h-4 w-4 inline mr-2" />Badges</CardTitle></CardHeader>
          <div className="px-6 pb-6 text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{profile.studentBadges?.length || 0}</p>
            <p className="text-xs text-gray-400 mt-1">Badges earned</p>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle><Calendar className="h-4 w-4 inline mr-2" />Achievement Timeline</CardTitle>
        </CardHeader>
        <div className="px-6 pb-6">
          {profile.achievements?.length > 0 ? (
            <div className="space-y-0">
              {profile.achievements.map((ach: any, i: number) => (
                <Link key={ach.id} href={`/teacher/verifications/${ach.id}`}>
                  <div className="flex gap-4 pb-6 relative group cursor-pointer">
                    {i < profile.achievements.length - 1 && (
                      <div className="absolute left-[17px] top-10 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />
                    )}
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center border-2 ${
                      ach.status === 'APPROVED'
                        ? 'bg-emerald-50 border-emerald-300'
                        : ach.status === 'REJECTED'
                        ? 'bg-red-50 border-red-300'
                        : 'bg-amber-50 border-amber-300'
                    }`}>
                      <Trophy className={`h-4 w-4 ${
                        ach.status === 'APPROVED' ? 'text-emerald-500' :
                        ach.status === 'REJECTED' ? 'text-red-500' :
                        'text-amber-500'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-400 transition-colors">{ach.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{ach.organization} · {formatDate(ach.achievementDate)}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge size="sm" variant="info">{categoryLabel(ach.category)}</Badge>
                        <Badge size="sm" variant={ach.status === 'APPROVED' ? 'success' : ach.status === 'REJECTED' ? 'error' : 'warning'}>
                          {ach.status}
                        </Badge>
                        {ach.points > 0 && <span className="text-xs font-semibold text-blue-400">+{ach.points}</span>}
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
