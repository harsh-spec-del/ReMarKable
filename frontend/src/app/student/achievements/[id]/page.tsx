'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, FileText, Download, ExternalLink, Image, Video } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { api } from '@/lib/api';
import { formatDate, getStatusColor, categoryLabel } from '@/lib/utils';
import { Achievement } from '@/types';
import Link from 'next/link';

export default function AchievementDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [achievement, setAchievement] = useState<Achievement | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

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
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Date</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                {formatDate(achievement.achievementDate)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Category</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                {categoryLabel(achievement.category)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Points</p>
              <p className="text-sm font-bold text-blue-400 dark:text-blue-400 mt-1">
                {achievement.points > 0 ? `+${achievement.points}` : '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider">Verified</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                {achievement.verifiedBy?.name || 'Pending'}
              </p>
            </div>
          </div>

          {achievement.description && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">Description</p>
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{achievement.description}</p>
            </div>
          )}

          {achievement.teacherRemarks && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
              <p className="text-xs text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1">Teacher Remarks</p>
              <p className="text-sm text-amber-800 dark:text-amber-300">{achievement.teacherRemarks}</p>
            </div>
          )}

          {achievement.files && achievement.files.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wider mb-3">
                Files ({achievement.files.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {achievement.files.map((file) => (
                  <a
                    key={file.id}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-page-bg dark:bg-gray-800/30 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                  >
                    {file.fileType.startsWith('image/') ? (
                      <Image className="h-5 w-5 text-blue-400" />
                    ) : file.fileType.startsWith('video/') ? (
                      <Video className="h-5 w-5 text-blue-400" />
                    ) : (
                      <FileText className="h-5 w-5 text-gray-400" />
                    )}
                    <span className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">
                      {file.fileName}
                    </span>
                    <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
