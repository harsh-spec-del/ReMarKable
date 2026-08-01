import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import { sendSuccess } from '../utils/response';
import { asString } from '../utils/helpers';
import { NotFoundError } from '../utils/errors';

export class AnalyticsController {
  private getScopes = async (req: Request) => {
    const scopes: { studentWhere: any; achievementWhere: any } = {
      studentWhere: {},
      achievementWhere: {},
    };
    if (req.user!.role === 'TEACHER') {
      const teacher = await prisma.teacherProfile.findUnique({
        where: { userId: req.user!.id },
        select: { id: true },
      });
      if (!teacher) throw new NotFoundError('Teacher profile');
      scopes.studentWhere.assignedTeacherId = teacher.id;
      scopes.achievementWhere.student = { assignedTeacherId: teacher.id };
    }
    return scopes;
  };

  getOverview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { studentWhere, achievementWhere } = await this.getScopes(req);
      const [
        totalStudents,
        totalAchievements,
        pendingVerifications,
        approvedToday,
        avgCgpa,
        totalBadgesAwarded,
      ] = await Promise.all([
        prisma.studentProfile.count({ where: studentWhere }),
        prisma.achievement.count({ where: achievementWhere }),
        prisma.achievement.count({ where: { ...achievementWhere, status: 'PENDING' } }),
        prisma.achievement.count({
          where: {
            ...achievementWhere,
            status: 'APPROVED',
            verifiedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
          },
        }),
        prisma.studentProfile.aggregate({ where: studentWhere, _avg: { cgpa: true } }),
        prisma.studentBadge.count({
          where: { student: { ...studentWhere } },
        }),
      ]);

      sendSuccess(res, {
        totalStudents,
        totalAchievements,
        pendingVerifications,
        approvedToday,
        averageCgpa: Number(avgCgpa._avg.cgpa || 0).toFixed(2),
        totalBadgesAwarded,
      });
    } catch (error) {
      next(error);
    }
  };

  getTopStudents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const departmentId = asString(req.query.departmentId);
      const year = asString(req.query.year);
      const limitQuery = asString(req.query.limit);
      const limit = Math.min(50, parseInt(limitQuery || '10'));

      const { studentWhere } = await this.getScopes(req);
      const where: any = { ...studentWhere };
      if (departmentId) where.departmentId = departmentId;
      if (year) where.year = year;

      const students = await prisma.studentProfile.findMany({
        where,
        orderBy: { overallPoints: 'desc' },
        take: limit,
        include: {
          user: { select: { name: true, email: true, photo: true } },
          department: true,
          _count: { select: { achievements: true, studentBadges: true } },
        },
      });

      sendSuccess(res, { students });
    } catch (error) {
      next(error);
    }
  };

  getByDepartment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { studentWhere } = await this.getScopes(req);
      const departments = await prisma.department.findMany({
        include: {
          students: {
            where: studentWhere,
            include: {
              user: { select: { name: true, photo: true } },
            },
            orderBy: { overallPoints: 'desc' },
            take: 5,
          },
          _count: { select: { students: { where: studentWhere } } },
        },
      });

      const data = await Promise.all(
        departments.map(async (dept) => {
          const avg = await prisma.studentProfile.aggregate({
            where: { departmentId: dept.id, ...studentWhere },
            _avg: { cgpa: true, overallPoints: true },
            _sum: { overallPoints: true },
          });

          return {
            id: dept.id,
            name: dept.name,
            shortName: dept.shortName,
            studentCount: dept._count.students,
            averageCgpa: Number(avg._avg.cgpa || 0).toFixed(2),
            averagePoints: Number(avg._avg.overallPoints || 0).toFixed(0),
            totalPoints: avg._sum.overallPoints || 0,
            topStudents: dept.students,
          };
        })
      );

      sendSuccess(res, { departments: data });
    } catch (error) {
      next(error);
    }
  };

  getByYear = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { studentWhere } = await this.getScopes(req);
      const years = ['FIRST', 'SECOND', 'THIRD', 'FOURTH'];
      const data = await Promise.all(
        years.map(async (year) => {
          const students = await prisma.studentProfile.findMany({
            where: { year: year as any, ...studentWhere },
            orderBy: { overallPoints: 'desc' },
            take: 5,
            include: {
              user: { select: { name: true, photo: true } },
              department: true,
            },
          });

          const avg = await prisma.studentProfile.aggregate({
            where: { year: year as any, ...studentWhere },
            _avg: { cgpa: true, overallPoints: true },
            _count: true,
          });

          return {
            year,
            studentCount: avg._count,
            averageCgpa: Number(avg._avg.cgpa || 0).toFixed(2),
            averagePoints: Number(avg._avg.overallPoints || 0).toFixed(0),
            topStudents: students,
          };
        })
      );

      sendSuccess(res, { years: data });
    } catch (error) {
      next(error);
    }
  };

  getByCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { achievementWhere } = await this.getScopes(req);
      const categories = await prisma.achievementCategory.findMany({
        where: { parentId: null },
        include: {
          children: {
            include: {
              _count: { select: { achievements: { where: achievementWhere } } },
            },
          },
          _count: { select: { achievements: { where: achievementWhere } } },
        },
      });

      const data = categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        type: cat.type,
        totalAchievements: cat._count.achievements,
        subCategories: cat.children.map((child) => ({
          id: child.id,
          name: child.name,
          totalAchievements: child._count.achievements,
        })),
      }));

      sendSuccess(res, { categories: data });
    } catch (error) {
      next(error);
    }
  };

  getDistribution = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { studentWhere, achievementWhere } = await this.getScopes(req);
      const departments = await prisma.department.findMany({
        select: {
          name: true,
          shortName: true,
          _count: { select: { students: { where: studentWhere } } },
        },
      });

      const statusCounts = await prisma.achievement.groupBy({
        by: ['status'],
        where: achievementWhere,
        _count: true,
      });

      const achievementsByType = await prisma.achievementCategory.groupBy({
        by: ['type'],
        where: {
          achievements: { some: achievementWhere },
        },
        _count: { _all: true },
      });

      const teacherId = studentWhere.assignedTeacherId as string | undefined;
      const monthlyTrend = await prisma.$queryRaw`
        SELECT
          TO_CHAR(a.created_at, 'YYYY-MM') as month,
          COUNT(*)::int as count
        FROM achievements a
        WHERE a.created_at >= NOW() - INTERVAL '12 months'
          ${teacherId ? Prisma.sql`AND a.student_id IN (SELECT id FROM student_profiles WHERE assigned_teacher_id = ${teacherId})` : Prisma.empty}
        GROUP BY month
        ORDER BY month ASC
      `;

      sendSuccess(res, {
        departmentDistribution: departments,
        statusDistribution: statusCounts,
        typeDistribution: achievementsByType,
        monthlyTrend,
      });
    } catch (error) {
      next(error);
    }
  };

  getStats = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { studentWhere, achievementWhere } = await this.getScopes(req);
      const [
        topCGPA,
        mostAchievements,
        mostVerified,
        approvalRate,
      ] = await Promise.all([
        prisma.studentProfile.findMany({
          where: studentWhere,
          orderBy: { cgpa: 'desc' },
          take: 10,
          include: { user: { select: { name: true, photo: true } }, department: true },
        }),
        prisma.studentProfile.findMany({
          where: studentWhere,
          orderBy: { achievements: { _count: 'desc' } },
          take: 10,
          include: {
            user: { select: { name: true, photo: true } },
            department: true,
            _count: { select: { achievements: true } },
          },
        }),
        prisma.studentProfile.findMany({
          where: studentWhere,
          orderBy: { achievements: { _count: 'desc' } },
          take: 10,
          include: {
            user: { select: { name: true, photo: true } },
            department: true,
            _count: { select: { achievements: true } },
          },
        }),
        prisma.achievement.aggregate({
          where: achievementWhere,
          _count: true,
          _sum: { points: true },
        }),
      ]);

      const totalAchievements = await prisma.achievement.count({ where: achievementWhere });
      const approvedAchievements = await prisma.achievement.count({
        where: { ...achievementWhere, status: 'APPROVED' },
      });

      sendSuccess(res, {
        topCGPA,
        mostAchievements,
        mostVerified,
        approvalRate: {
          total: totalAchievements,
          approved: approvedAchievements,
          rate: totalAchievements > 0 ? ((approvedAchievements / totalAchievements) * 100).toFixed(1) : '0',
        },
        pending: await prisma.achievement.count({ where: { ...achievementWhere, status: 'PENDING' } }),
        rejected: await prisma.achievement.count({ where: { ...achievementWhere, status: 'REJECTED' } }),
      });
    } catch (error) {
      next(error);
    }
  };
}
