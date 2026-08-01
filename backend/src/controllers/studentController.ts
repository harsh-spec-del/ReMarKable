import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated } from '../utils/response';
import { parsePagination, asString } from '../utils/helpers';
import { NotFoundError } from '../utils/errors';
import { withFileUrls } from '../config/storage';

export class StudentController {
  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const departmentId = asString(req.query.departmentId);
      const year = asString(req.query.year);
      const section = asString(req.query.section);
      const search = asString(req.query.search);
      const assignedTeacherId = asString(req.query.assignedTeacherId);

      const where: any = {};

      if (departmentId) where.departmentId = departmentId;
      if (year) where.year = year;
      if (section) where.section = section;
      if (assignedTeacherId === 'unassigned') {
        where.assignedTeacherId = null;
      } else if (assignedTeacherId) {
        where.assignedTeacherId = assignedTeacherId;
      }

      if (req.user!.role === 'TEACHER') {
        const teacher = await prisma.teacherProfile.findUnique({
          where: { userId: req.user!.id },
          select: { id: true },
        });
        if (!teacher) throw new NotFoundError('Teacher profile');
        where.assignedTeacherId = teacher.id;
      }

      if (search) {
        where.OR = [
          { registerNumber: { contains: search as string, mode: 'insensitive' } },
          { user: { name: { contains: search as string, mode: 'insensitive' } } },
        ];
      }

      const [students, total] = await Promise.all([
        prisma.studentProfile.findMany({
          where,
          skip,
          take: limit,
          orderBy: { overallPoints: 'desc' },
          include: {
            user: { select: { name: true, email: true, photo: true } },
            department: true,
            assignedTeacher: { include: { user: { select: { name: true } } } },
            _count: { select: { achievements: true, studentBadges: true } },
          },
        }),
        prisma.studentProfile.count({ where }),
      ]);

      sendPaginated(res, students, total, page, limit);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const student = await prisma.studentProfile.findFirst({
        where: {
          OR: [
            { id: req.params.id as string },
            { userId: req.params.id as string },
            { registerNumber: req.params.id as string },
          ],
        },
        include: {
          user: { select: { name: true, email: true, phone: true, photo: true, createdAt: true } },
          department: true,
          achievements: {
            include: {
              category: { include: { parent: true } },
              files: true,
            },
            orderBy: { createdAt: 'desc' },
          },
          studentBadges: {
            include: { badge: true },
            orderBy: { awardedAt: 'desc' },
          },
          cgpaEntries: {
            orderBy: { semester: 'desc' },
            take: 10,
          },
        },
      });

      if (!student) throw new NotFoundError('Student');

      const withUrls = await Promise.all(
        student.achievements.map(async (a) => ({ ...a, files: await withFileUrls(a.files) }))
      );

      sendSuccess(res, { student: { ...student, achievements: withUrls } });
    } catch (error) {
      next(error);
    }
  };

  getAchievements = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const status = asString(req.query.status);
      const categoryId = asString(req.query.categoryId);

      const where: any = { studentId: req.params.id as string };
      if (status) where.status = status;
      if (categoryId) where.categoryId = categoryId;

      const [achievements, total] = await Promise.all([
        prisma.achievement.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            category: { include: { parent: true } },
            files: true,
            verifiedBy: { select: { name: true } },
          },
        }),
        prisma.achievement.count({ where }),
      ]);

      const withUrls = await Promise.all(
        achievements.map(async (a) => ({ ...a, files: await withFileUrls(a.files) }))
      );

      sendPaginated(res, withUrls, total, page, limit);
    } catch (error) {
      next(error);
    }
  };

  getBadges = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const badges = await prisma.studentBadge.findMany({
        where: { studentId: req.params.id as string },
        include: { badge: true },
        orderBy: { awardedAt: 'desc' },
      });

      sendSuccess(res, { badges });
    } catch (error) {
      next(error);
    }
  };
}
