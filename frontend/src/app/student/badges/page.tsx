'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Trophy, Zap, Briefcase, Medal, Globe, Lightbulb, Star } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { StudentBadge } from '@/types';

const iconMap: Record<string, React.ReactNode> = {
  Trophy: <Trophy className="h-6 w-6" />,
  Lightbulb: <Lightbulb className="h-6 w-6" />,
  Briefcase: <Briefcase className="h-6 w-6" />,
  Zap: <Zap className="h-6 w-6" />,
  Medal: <Medal className="h-6 w-6" />,
  Globe: <Globe className="h-6 w-6" />,
  Award: <Award className="h-6 w-6" />,
  Star: <Star className="h-6 w-6" />,
};

const colorMap: Record<string, string> = {
  ACADEMIC: 'from-blue-400 to-blue-600',
  SPORTS: 'from-emerald-500 to-teal-600',
  GENERAL: 'from-purple-500 to-pink-600',
};

export default function BadgesPage() {
  const { user } = useAuthStore();
  const [allBadges, setAllBadges] = useState<any[]>([]);
  const [studentBadges, setStudentBadges] = useState<StudentBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [badgesRes, studentRes] = await Promise.all([
          api.getBadges(),
          api.getStudent(user!.id),
        ]);
        setAllBadges(badgesRes.data.badges || []);
        setStudentBadges(studentRes.data.student?.studentBadges || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [user]);

  const earnedBadgeIds = new Set(studentBadges.map((sb) => sb.badgeId));

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Badges</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {studentBadges.length} of {allBadges.length} badges earned
        </p>
      </div>

      {studentBadges.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Earned Badges</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {studentBadges.map((sb, i) => (
              <motion.div
                key={sb.badgeId}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="text-center py-8">
                  <div className={`h-14 w-14 mx-auto rounded-2xl bg-gradient-to-br ${colorMap[sb.badge.category] || 'from-blue-400 to-blue-600'} flex items-center justify-center text-white mb-4`}>
                    {iconMap[sb.badge.icon] || <Award className="h-6 w-6" />}
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{sb.badge.name}</h3>
                  {sb.badge.description && (
                    <p className="text-xs text-gray-400 mt-1">{sb.badge.description}</p>
                  )}
                  <Badge variant="success" size="sm" className="mt-3">Earned</Badge>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">All Badges</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {allBadges.map((badge, i) => {
            const earned = earnedBadgeIds.has(badge.id);
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className={`text-center py-8 ${!earned ? 'opacity-40' : ''}`}>
                  <div className={`h-14 w-14 mx-auto rounded-2xl bg-gradient-to-br ${colorMap[badge.category] || 'from-gray-400 to-gray-500'} flex items-center justify-center text-white mb-4`}>
                    {iconMap[badge.icon] || <Award className="h-6 w-6" />}
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{badge.name}</h3>
                  {badge.description && (
                    <p className="text-xs text-gray-400 mt-1">{badge.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">{badge._count?.studentBadges || 0} earned</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
