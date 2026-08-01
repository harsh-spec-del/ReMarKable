import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated } from '../utils/response';
import { parsePagination, asString } from '../utils/helpers';
import { NotFoundError } from '../utils/errors';

export class NotificationController {
  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);

      const where = { userId: req.user!.id };

      const [notifications, total, unreadCount] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.notification.count({ where }),
        prisma.notification.count({ where: { ...where, isRead: false } }),
      ]);

      res.json({
        success: true,
        data: notifications,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
        unreadCount,
      });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const notification = await prisma.notification.findFirst({
        where: { id: req.params.id as string, userId: req.user!.id },
      });

      if (!notification) throw new NotFoundError('Notification');

      await prisma.notification.update({
        where: { id: req.params.id as string },
        data: { isRead: true },
      });

      sendSuccess(res, { message: 'Marked as read' });
    } catch (error) {
      next(error);
    }
  };

  markAllAsRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await prisma.notification.updateMany({
        where: { userId: req.user!.id, isRead: false },
        data: { isRead: true },
      });

      sendSuccess(res, { message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  };
}
