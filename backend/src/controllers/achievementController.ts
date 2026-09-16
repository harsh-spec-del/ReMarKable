import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated } from '../utils/response';
import { parsePagination, asString } from '../utils/helpers';
import { NotFoundError, ForbiddenError, ValidationError } from '../utils/errors';
import { saveFile, deleteFile, withFileUrls } from '../config/storage';
import { z } from 'zod';

const createSchema = z.object({
  title: z.string().min(3).max(300),
  description: z.string().optional(),
  organization: z.string().min(1).max(300),
  achievementDate: z.string(),
  categoryId: z.string(),
});

export class AchievementController {
  getCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await prisma.achievementCategory.findMany({
        orderBy: { type: 'asc' },
        include: {
          children: { orderBy: { points: 'desc' } },
        },
      });
      sendSuccess(res, { categories });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createSchema.parse(req.body);

      const student = await prisma.studentProfile.findUnique({
        where: { userId: req.user!.id },
      });

      if (!student) throw new ForbiddenError('Only students can create achievements');

      const category = await prisma.achievementCategory.findFirst({
        where: { OR: [{ id: data.categoryId }, { name: data.categoryId }] },
      });
      if (!category) throw new NotFoundError('Category');
      const achievement = await prisma.achievement.create({
        data: {
          studentId: student.id,
          categoryId: category.id,
          title: data.title,
          description: data.description,
          organization: data.organization,
          achievementDate: new Date(data.achievementDate),
        },
      });

      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length > 0) {
        const stored = await Promise.all(files.map((f) => saveFile(f.buffer, f.originalname)));
        await prisma.achievementFile.createMany({
          data: stored.map((f, i) => ({
            achievementId: achievement.id,
            fileName: files[i].originalname,
            fileType: files[i].mimetype,
            fileSize: files[i].size,
            filePath: f.key,
          })),
        });
      }

      await prisma.notification.create({
        data: {
          userId: req.user!.id,
          title: 'Achievement Submitted',
          message: `Your achievement "${data.title}" has been submitted for verification.`,
          type: 'ACHIEVEMENT_PENDING',
          link: `/student/achievements/${achievement.id}`,
        },
      });

      const result = await prisma.achievement.findUnique({
        where: { id: achievement.id },
        include: { files: true, category: true },
      });

      sendSuccess(res, { achievement: { ...result, files: await withFileUrls(result?.files || []) } }, 201);
    } catch (error) {
      next(error);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const status = asString(req.query.status);
      const categoryId = asString(req.query.categoryId);
      const studentId = asString(req.query.studentId);

      const where: any = {};

      if (req.user!.role === 'STUDENT') {
        const student = await prisma.studentProfile.findUnique({
          where: { userId: req.user!.id },
        });
        if (student) where.studentId = student.id;
      }
      if (status) where.status = status;
      if (categoryId) where.categoryId = categoryId;
      if (studentId) where.studentId = studentId;

      const [achievements, total] = await Promise.all([
        prisma.achievement.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            category: { include: { parent: true } },
            files: true,
            student: {
              include: {
                user: { select: { name: true, photo: true } },
                department: true,
              },
            },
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

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const achievement = await prisma.achievement.findUnique({
        where: { id: req.params.id as string },
        include: {
          category: { include: { parent: true } },
          files: true,
          student: {
            include: {
              user: { select: { name: true, email: true, photo: true } },
              department: true,
            },
          },
          verifiedBy: { select: { id: true, name: true } },
        },
      });

      if (!achievement) throw new NotFoundError('Achievement');

      sendSuccess(res, { achievement: { ...achievement, files: await withFileUrls(achievement.files) } });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.achievement.findUnique({
        where: { id: req.params.id as string },
      });

      if (!existing) throw new NotFoundError('Achievement');
      if (existing.status !== 'PENDING') {
        throw new ForbiddenError('Cannot update a verified achievement');
      }

      if (req.user!.role === 'STUDENT') {
        const student = await prisma.studentProfile.findUnique({
          where: { userId: req.user!.id },
        });
        if (existing.studentId !== student?.id) {
          throw new ForbiddenError('Not your achievement');
        }
      }

      const achievement = await prisma.achievement.update({
        where: { id: req.params.id as string },
        data: {
          title: req.body.title,
          description: req.body.description,
          organization: req.body.organization,
          achievementDate: req.body.achievementDate ? new Date(req.body.achievementDate) : undefined,
          categoryId: req.body.categoryId,
        },
        include: { files: true, category: true },
      });

      sendSuccess(res, { achievement });
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.achievement.findUnique({
        where: { id: req.params.id as string },
        include: {
          category: true,
          files: true,
          student: { select: { id: true, userId: true } },
        },
      });

      if (!existing) throw new NotFoundError('Achievement');

      if (req.user!.role === 'STUDENT') {
        const student = await prisma.studentProfile.findUnique({
          where: { userId: req.user!.id },
        });
        if (existing.studentId !== student?.id) {
          throw new ForbiddenError('Not your achievement');
        }
      }

      await prisma.achievement.delete({ where: { id: req.params.id as string } });

      if (existing.status === 'APPROVED' && existing.points > 0) {
        const typeField = existing.category.type === 'SPORTS' ? 'sportsPoints' : 'academicPoints';
        await prisma.studentProfile.update({
          where: { id: existing.studentId },
          data: {
            overallPoints: { decrement: existing.points },
            [typeField]: { decrement: existing.points },
          },
        });
      }

      await Promise.all(existing.files.map((f) => deleteFile(f.filePath)));

      sendSuccess(res, { message: 'Achievement deleted' });
    } catch (error) {
      next(error);
    }
  };

  addFiles = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.achievement.findUnique({
        where: { id: req.params.id as string },
      });
      if (!existing) throw new NotFoundError('Achievement');

      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        return sendSuccess(res, { files: [] });
      }

      const stored = await Promise.all(files.map((f) => saveFile(f.buffer, f.originalname)));

      await prisma.achievementFile.createMany({
        data: stored.map((f, i) => ({
          achievementId: req.params.id as string,
          fileName: files[i].originalname,
          fileType: files[i].mimetype,
          fileSize: files[i].size,
          filePath: f.key,
        })),
      });

      const achievementFiles = await prisma.achievementFile.findMany({
        where: { achievementId: req.params.id as string },
      });

      sendSuccess(res, { files: await withFileUrls(achievementFiles) }, 201);
    } catch (error) {
      next(error);
    }
  };

  removeFile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const file = await prisma.achievementFile.findFirst({
        where: { id: req.params.fileId as string, achievementId: req.params.id as string },
      });
      if (!file) throw new NotFoundError('File');

      await prisma.achievementFile.delete({ where: { id: req.params.fileId as string } });
      await deleteFile(file.filePath);
      sendSuccess(res, { message: 'File removed' });
    } catch (error) {
      next(error);
    }
  };

  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, type, parentId, points } = req.body;

      if (!name || !type || typeof points !== 'number') {
        throw new ValidationError('name, type, and points are required');
      }
      if (!['ACADEMIC', 'SPORTS'].includes(type)) throw new ValidationError('type must be ACADEMIC or SPORTS');

      const category = await prisma.achievementCategory.create({
        data: { name, type, parentId, points },
      });

      sendSuccess(res, { category }, 201);
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { name, type, parentId, points } = req.body;

      const existing = await prisma.achievementCategory.findUnique({ where: { id: id as string } });
      if (!existing) throw new NotFoundError('Category');

      const category = await prisma.achievementCategory.update({
        where: { id: id as string },
        data: { name, type, parentId, points },
      });

      sendSuccess(res, { category });
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const existing = await prisma.achievementCategory.findUnique({ where: { id: id as string } });
      if (!existing) throw new NotFoundError('Category');

      // Also delete corresponding point configs
      await prisma.pointConfig.deleteMany({
        where: { subCategory: existing.name },
      });

      await prisma.achievementCategory.delete({ where: { id: id as string } });

      sendSuccess(res, { message: 'Category deleted' });
    } catch (error) {
      next(error);
    }
  };
}
