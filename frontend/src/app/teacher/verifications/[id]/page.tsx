'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, FileText, Image, Video, ExternalLink, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate, categoryLabel } from '@/lib/utils';
import { Achievement } from '@/types';
import toast from 'react-hot-toast';

export default function VerificationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [achievement, setAchievement] = useState<Achievement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.getAchievement(params.id as string);
        setAchievement(res.data.achievement);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [params.id]);

  const handleVerify = async (status: 'APPROVED' | 'REJECTED') => {
    if (status === 'REJECTED' && !remarks.trim()) {
      toast.error('Please provide remarks when rejecting');
      return;
    }
    setIsVerifying(true);
    try {
      await api.verifyAchievement(params.id as string, status, remarks);
      toast.success(`Achievement ${status.toLowerCase()} successfully`);
      router.push('/teacher/verifications');
    } catch (error: any) {
      toast.error(error.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!achievement) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400">Achievement not found</p>
        <Button variant="ghost" onClick={() => router.back()} className="mt-4">Go back</Button>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to verifications
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                    <Trophy className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{achievement.title}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">{achievement.organization}</p>
                  </div>
                </div>
                <Badge
                  variant={achievement.status === 'APPROVED' ? 'success' : achievement.status === 'REJECTED' ? 'error' : 'warning'}
                  size="md"
                >
                  {achievement.status}
                </Badge>
              </div>
            </CardHeader>
            <div className="px-6 pb-6 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Date</p>
                  <p className="text-sm font-medium mt-1">{formatDate(achievement.achievementDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Category</p>
                  <p className="text-sm font-medium mt-1">{categoryLabel(achievement.category)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Points</p>
                  <p className="text-sm font-bold text-blue-400 dark:text-blue-400">{achievement.points > 0 ? `+${achievement.points}` : '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Submitted</p>
                  <p className="text-sm font-medium mt-1">{formatDate(achievement.createdAt)}</p>
                </div>
              </div>

              {achievement.description && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Description</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{achievement.description}</p>
                </div>
              )}

              {/* Files */}
              {achievement.files && achievement.files.length > 0 && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">Files ({achievement.files.length})</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {achievement.files.map((file) => (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 rounded-xl bg-page-bg dark:bg-gray-800/30 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                      >
                        {file.fileType.startsWith('image/') ? <Image className="h-5 w-5 text-blue-400" /> :
                         file.fileType.startsWith('video/') ? <Video className="h-5 w-5 text-blue-400" /> :
                         <FileText className="h-5 w-5 text-gray-400" />}
                        <span className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">{file.fileName}</span>
                        <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Student Info */}
          <Card>
            <CardHeader>
              <CardTitle>Student</CardTitle>
            </CardHeader>
            <div className="px-6 pb-6">
              <div className="flex flex-col items-center text-center">
                <Avatar src={achievement.student?.user?.photo} name={achievement.student?.user?.name} size="lg" className="mb-3" />
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{achievement.student?.user?.name}</h3>
                <p className="text-xs text-gray-400">{achievement.student?.registerNumber}</p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="info" size="sm">{achievement.student?.department?.shortName}</Badge>
                  <Badge size="sm">{achievement.student?.year}</Badge>
                </div>
                <div className="w-full mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{achievement.student?.overallPoints || 0}</p>
                    <p className="text-xs text-gray-400">Points</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{Number(achievement.student?.cgpa || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-400">CGPA</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Verify Actions */}
          {achievement.status === 'PENDING' && (
            <Card>
              <CardHeader>
                <CardTitle>Verify</CardTitle>
              </CardHeader>
              <div className="px-6 pb-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Remarks</label>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Optional remarks..."
                    rows={3}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-[#27272a] focus:outline-none focus:ring-2 focus:ring-blue-400/20 resize-none"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => handleVerify('APPROVED')}
                    isLoading={isVerifying}
                    leftIcon={<CheckCircle className="h-4 w-4" />}
                    className="w-full"
                  >
                    Approve
                  </Button>
                  <Button
                    onClick={() => handleVerify('REJECTED')}
                    isLoading={isVerifying}
                    leftIcon={<XCircle className="h-4 w-4" />}
                    variant="danger"
                    className="w-full"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {achievement.status !== 'PENDING' && (
            <Card>
              <div className="p-6 text-center">
                <div className={`h-12 w-12 mx-auto rounded-xl flex items-center justify-center mb-3 ${
                  achievement.status === 'APPROVED'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30'
                    : 'bg-red-50 dark:bg-red-950/30'
                }`}>
                  {achievement.status === 'APPROVED'
                    ? <CheckCircle className="h-6 w-6 text-emerald-500" />
                    : <XCircle className="h-6 w-6 text-red-500" />
                  }
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {achievement.status === 'APPROVED' ? 'Approved' : 'Rejected'}
                </p>
                {achievement.verifiedBy && (
                  <p className="text-xs text-gray-400 mt-1">by {achievement.verifiedBy.name}</p>
                )}
                {achievement.verifiedAt && (
                  <p className="text-xs text-gray-400">{formatDate(achievement.verifiedAt)}</p>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}
