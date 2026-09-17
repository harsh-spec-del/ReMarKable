import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/database';
import { sendSuccess, sendPaginated } from '../utils/response';
import { parsePagination, asString } from '../utils/helpers';
import { NotFoundError, ValidationError } from '../utils/errors';

export class AdminController {
  listUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const { role, search } = req.query;

      const where: any = {};
      if (role) where.role = role;
      if (search) {
        where.OR = [
          { name: { contains: search as string, mode: 'insensitive' } },
          { email: { contains: search as string, mode: 'insensitive' } },
        ];
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
            studentProfile: { select: { registerNumber: true, department: { select: { name: true } } } },
            teacherProfile: {
              select: {
                id: true,
                employeeId: true,
                department: { select: { name: true } },
                _count: { select: { students: true } },
              },
            },
            adminProfile: { select: { employeeId: true } },
          },
        }),
        prisma.user.count({ where }),
      ]);

      sendPaginated(res, users, total, page, limit);
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, role, isActive } = req.body;

      const existing = await prisma.user.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new NotFoundError('User');

      if (email && !/^[^\s@]+@rmkec\.ac\.in$/i.test(email)) {
        throw new ValidationError('Only @rmkec.ac.in email addresses are allowed');
      }

      const user = await prisma.user.update({
        where: { id: req.params.id as string },
        data: { name, email, role, isActive },
        select: { id: true, name: true, email: true, role: true, isActive: true },
      });

      sendSuccess(res, { user });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.user.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new NotFoundError('User');

      await prisma.user.update({
        where: { id: req.params.id as string },
        data: { isActive: false },
      });

      sendSuccess(res, { message: 'User deactivated' });
    } catch (error) {
      next(error);
    }
  };

  assignStudents = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teacherId = req.params.id as string;
      const studentIds = Array.isArray(req.body.studentIds) ? req.body.studentIds : [];

      const teacher = await prisma.user.findUnique({
        where: { id: teacherId },
        include: { teacherProfile: { select: { id: true } } },
      });

      if (!teacher || !teacher.teacherProfile) throw new NotFoundError('Teacher');
      const teacherProfileId = teacher.teacherProfile.id;

      if (studentIds.length > 0) {
        const count = await prisma.studentProfile.count({
          where: { id: { in: studentIds } },
        });
        if (count !== studentIds.length) {
          throw new ValidationError('One or more students do not exist');
        }
      }

      await prisma.$transaction([
        prisma.studentProfile.updateMany({
          where: { assignedTeacherId: teacherProfileId },
          data: { assignedTeacherId: null },
        }),
        ...studentIds.map((id: string) =>
          prisma.studentProfile.update({
            where: { id },
            data: { assignedTeacherId: teacherProfileId },
          })
        ),
      ]);

      sendSuccess(res, { assigned: studentIds.length });
    } catch (error) {
      next(error);
    }
  };

  assignStudentsByRange = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const teacherId = req.params.id as string;
      const { startRegisterNumber, endRegisterNumber } = req.body;

      if (!startRegisterNumber || !endRegisterNumber) {
        throw new ValidationError('Both startRegisterNumber and endRegisterNumber are required');
      }

      const teacher = await prisma.user.findUnique({
        where: { id: teacherId },
        include: { teacherProfile: { select: { id: true } } },
      });

      if (!teacher || !teacher.teacherProfile) throw new NotFoundError('Teacher');
      const teacherProfileId = teacher.teacherProfile.id;

      const startNum = parseInt(startRegisterNumber, 10);
      const endNum = parseInt(endRegisterNumber, 10);

      if (isNaN(startNum) || isNaN(endNum) || startNum > endNum) {
        throw new ValidationError('Invalid register number range');
      }

      const registerNumbers = [];
      for (let i = startNum; i <= endNum; i++) {
        registerNumbers.push(i.toString());
      }

      const students = await prisma.studentProfile.findMany({
        where: {
          registerNumber: { in: registerNumbers },
        },
        select: { id: true, registerNumber: true },
      });

      if (students.length === 0) {
        throw new ValidationError('No students found in the specified range');
      }

      const studentIds = students.map(s => s.id);

      await prisma.studentProfile.updateMany({
        where: { id: { in: studentIds } },
        data: { assignedTeacherId: teacherProfileId },
      });

      sendSuccess(res, {
        assigned: students.length,
        students: students.map(s => ({ id: s.id, registerNumber: s.registerNumber })),
      });
    } catch (error) {
      next(error);
    }
  };

  listDepartments = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const departments = await prisma.department.findMany({
        orderBy: { name: 'asc' },
        include: { _count: { select: { students: true, teachers: true } } },
      });

      sendSuccess(res, { departments });
    } catch (error) {
      next(error);
    }
  };

  createDepartment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, shortName, code } = req.body;

      if (!name || !shortName || !code) {
        throw new ValidationError('Name, shortName, and code are required');
      }

      const dept = await prisma.department.create({
        data: { name, shortName, code },
      });

      sendSuccess(res, { department: dept }, 201);
    } catch (error) {
      next(error);
    }
  };

  updateDepartment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, shortName, code } = req.body;

      const existing = await prisma.department.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new NotFoundError('Department');

      const dept = await prisma.department.update({
        where: { id: req.params.id as string },
        data: { name, shortName, code },
      });

      sendSuccess(res, { department: dept });
    } catch (error) {
      next(error);
    }
  };

  deleteDepartment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const existing = await prisma.department.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new NotFoundError('Department');

      const studentCount = await prisma.studentProfile.count({ where: { departmentId: req.params.id as string } });
      if (studentCount > 0) {
        throw new ValidationError('Cannot delete department with active students');
      }

      await prisma.department.delete({ where: { id: req.params.id as string } });
      sendSuccess(res, { message: 'Department deleted' });
    } catch (error) {
      next(error);
    }
  };

  getPointConfig = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const configs = await prisma.pointConfig.findMany({
        orderBy: [{ category: 'asc' }, { subCategory: 'asc' }],
      });

      sendSuccess(res, { configs });
    } catch (error) {
      next(error);
    }
  };

  updatePointConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { points, description } = req.body;

      const existing = await prisma.pointConfig.findUnique({ where: { id: req.params.id as string } });
      if (!existing) throw new NotFoundError('Point config');

      if (typeof points !== 'number' || points < 0) {
        throw new ValidationError('Points must be a positive number');
      }

      const config = await prisma.pointConfig.update({
        where: { id: req.params.id as string },
        data: { points, description },
      });

      sendSuccess(res, { config });
    } catch (error) {
      next(error);
    }
  };

  createPointConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { category, subCategory, achievementType, points, description } = req.body;

      if (!category || !subCategory || !achievementType || typeof points !== 'number') {
        throw new ValidationError('category, subCategory, achievementType, and points are required');
      }
      if (points < 0) throw new ValidationError('Points must be a positive number');
      if (!['ACADEMIC', 'SPORTS'].includes(category)) throw new ValidationError('Category must be ACADEMIC or SPORTS');
      if (!['INTER_COLLEGE', 'INTRA_COLLEGE', 'ZONAL', 'STATE', 'NATIONAL', 'INTERNATIONAL', 'HACKATHON', 'PROJECT', 'PAPER', 'INTERNSHIP', 'OTHER'].includes(achievementType)) {
        throw new ValidationError('Invalid achievementType');
      }

      const config = await prisma.pointConfig.create({
        data: { category, subCategory, achievementType, points, description },
      });

      sendSuccess(res, { config }, 201);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint')) {
        return next(new ValidationError('This point configuration already exists'));
      }
      next(error);
    }
  };

  deletePointConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const existing = await prisma.pointConfig.findUnique({ where: { id: id as string } });
      if (!existing) throw new NotFoundError('Point config');

      await prisma.pointConfig.delete({ where: { id: id as string } });

      sendSuccess(res, { message: 'Point configuration deleted' });
    } catch (error) {
      next(error);
    }
  };

  createAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password, employeeId, phone } = req.body;

      if (!name || !email || !password || !employeeId) {
        throw new ValidationError('name, email, password, and employeeId are required');
      }

      if (!/@rmkec\.ac\.in$/i.test(email)) {
        throw new ValidationError('Only @rmkec.ac.in email addresses are allowed');
      }

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        throw new ValidationError('Email already registered');
      }

      const existingAdmin = await prisma.adminProfile.findUnique({ where: { employeeId } });
      if (existingAdmin) {
        throw new ValidationError('Employee ID already registered');
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: 'ADMIN',
          phone,
          adminProfile: { create: { employeeId } },
        },
        select: { id: true, name: true, email: true, role: true, adminProfile: true },
      });

      sendSuccess(res, { user }, 201);
    } catch (error) {
      next(error);
    }
  };

  getAdminRequests = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const status = (req.query.status as string) || 'PENDING';

      const [requests, total] = await Promise.all([
        prisma.adminRequest.findMany({
          where: { status },
          orderBy: { requestedAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.adminRequest.count({ where: { status } }),
      ]);

      sendSuccess(res, { requests, total, page, limit, totalPages: Math.ceil(total / limit) });
    } catch (error) {
      next(error);
    }
  };

  approveAdminRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const request = await prisma.adminRequest.findUnique({ where: { id: id as string } });
      if (!request) throw new NotFoundError('Admin request');

      if (request.status !== 'PENDING') {
        throw new ValidationError('Request already processed');
      }

      const existingUser = await prisma.user.findUnique({ where: { email: request.email } });
      if (existingUser) {
        throw new ValidationError('User with this email already exists');
      }

      const hashedPassword = request.password;

      const user = await prisma.user.create({
        data: {
          name: request.name,
          email: request.email,
          password: hashedPassword,
          role: 'ADMIN',
          phone: request.phone,
          adminProfile: { create: { employeeId: request.employeeId } },
        },
        select: { id: true, name: true, email: true, role: true, adminProfile: true },
      });

      await prisma.adminRequest.update({
        where: { id: id as string },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          reviewedBy: (req.user as any).id,
        },
      });

      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Admin Access Approved',
          message: 'Your admin access request has been approved. You can now log in.',
          type: 'ACHIEVEMENT_APPROVED',
          link: '/login',
        },
      });

      sendSuccess(res, { user, message: 'Admin request approved' });
    } catch (error) {
      next(error);
    }
  };

  rejectAdminRequest = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;

      const request = await prisma.adminRequest.findUnique({ where: { id: id as string } });
      if (!request) throw new NotFoundError('Admin request');

      if (request.status !== 'PENDING') {
        throw new ValidationError('Request already processed');
      }

      await prisma.adminRequest.update({
        where: { id: id as string },
        data: {
          status: 'REJECTED',
          reviewedAt: new Date(),
          reviewedBy: (req.user as any).id,
          rejectionReason: reason || 'Not approved by admin head',
        },
      });

      await prisma.notification.create({
        data: {
          userId: req.user!.id,
          title: 'Admin Request Rejected',
          message: `Admin request for ${request.email} was rejected. Reason: ${reason || 'Not approved by admin head'}`,
          type: 'ACHIEVEMENT_REJECTED',
          link: '/admin/admin-requests',
        },
      });

      sendSuccess(res, { message: 'Admin request rejected' });
    } catch (error) {
      next(error);
    }
  };
}
