import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess } from '../utils/response';

const baseInclude = {
  user: { select: { name: true, email: true, photo: true } },
  department: true,
  studentBadges: {
    include: { badge: true },
    take: 3,
  },
  _count: { select: { achievements: true } },
};

function pointsField(categoryType?: string) {
  if (categoryType === 'SPORTS') return 'sportsPoints';
  if (categoryType === 'ACADEMIC') return 'academicPoints';
  return 'overallPoints';
}

export class LeaderboardController {
  private async rankStudents(where: any, categoryType: string, take: number) {
    const field = pointsField(categoryType) as 'overallPoints' | 'academicPoints' | 'sportsPoints';

    if (categoryType) {
      where.achievements = {
        some: {
          status: 'APPROVED',
          category: { type: categoryType as any },
        },
      };
    }

    const students = await prisma.studentProfile.findMany({
      where,
      orderBy: [{ [field]: 'desc' }, { rank: 'asc' }],
      take,
      include: baseInclude,
    });

    return students.map((s) => ({ ...s, points: s[field] }));
  }

  getLeaderboard = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { departmentId, year, categoryType, limit: limitQuery } = req.query;
      const take = Math.min(100, parseInt(limitQuery as string) || 50);

      const where: any = {};

      if (departmentId) where.departmentId = departmentId;
      if (year) where.year = year;

      const students = await this.rankStudents(where, (categoryType as string) || '', take);
      sendSuccess(res, { students });
    } catch (error) {
      next(error);
    }
  };

  getTop3 = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { departmentId, year, categoryType } = req.query;

      const where: any = {};
      if (departmentId) where.departmentId = departmentId;
      if (year) where.year = year;

      const ranked = await this.rankStudents(where, (categoryType as string) || '', 3);

      const achievementsMap = await prisma.achievement.findMany({
        where: {
          status: 'APPROVED',
          studentId: { in: ranked.map((s) => s.id) },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: { category: { include: { parent: true } } },
      });

      const podium = ranked.map((s, i) => ({
        rank: i + 1,
        id: s.id,
        name: s.user.name,
        photo: s.user.photo,
        department: s.department.name,
        year: s.year,
        points: s.points,
        overallPoints: s.overallPoints,
        cgpa: Number(s.cgpa),
        badges: s.studentBadges.map((sb: any) => sb.badge),
        recentAchievements: achievementsMap
          .filter((a) => a.studentId === s.id)
          .slice(0, 5)
          .map((a: any) => ({
            title: a.title,
            category: a.category.parent ? `${a.category.parent.name} › ${a.category.name}` : a.category.name,
            points: a.points,
          })),
      }));

      sendSuccess(res, { podium });
    } catch (error) {
      next(error);
    }
  };
}
