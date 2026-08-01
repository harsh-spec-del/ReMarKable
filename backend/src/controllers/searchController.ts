import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess } from '../utils/response';

export class SearchController {
  search = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const q = (req.query.q as string || '').trim();

      if (!q || q.length < 2) {
        return sendSuccess(res, { results: { students: [], achievements: [], departments: [] } });
      }

      const [students, achievements, departments] = await Promise.all([
        prisma.studentProfile.findMany({
          where: {
            OR: [
              { registerNumber: { contains: q, mode: 'insensitive' } },
              { user: { name: { contains: q, mode: 'insensitive' } } },
            ],
          },
          take: 10,
          include: {
            user: { select: { name: true, email: true, photo: true } },
            department: true,
          },
        }),
        prisma.achievement.findMany({
          where: {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { organization: { contains: q, mode: 'insensitive' } },
            ],
          },
          take: 10,
          include: {
            category: { include: { parent: true } },
            student: {
              include: {
                user: { select: { name: true } },
              },
            },
          },
        }),
        prisma.department.findMany({
          where: {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { shortName: { contains: q, mode: 'insensitive' } },
              { code: { contains: q, mode: 'insensitive' } },
            ],
          },
          take: 5,
        }),
      ]);

      sendSuccess(res, { results: { students, achievements, departments } });
    } catch (error) {
      next(error);
    }
  };
}
