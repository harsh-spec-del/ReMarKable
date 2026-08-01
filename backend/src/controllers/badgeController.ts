import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess } from '../utils/response';
import { NotFoundError } from '../utils/errors';

export class BadgeController {
  getAll = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const badges = await prisma.badge.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { studentBadges: true } } },
      });

      sendSuccess(res, { badges });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const badge = await prisma.badge.findUnique({
        where: { id: req.params.id as string },
        include: {
          studentBadges: {
            include: {
              student: {
                include: {
                  user: { select: { name: true, photo: true } },
                  department: true,
                },
              },
            },
            orderBy: { awardedAt: 'desc' },
            take: 50,
          },
        },
      });

      if (!badge) throw new NotFoundError('Badge');

      sendSuccess(res, { badge });
    } catch (error) {
      next(error);
    }
  };
}
