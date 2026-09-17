import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { sendSuccess, sendError } from '../utils/response';
import { AppError, ValidationError } from '../utils/errors';
import { z } from 'zod';

const ALLOWED_EMAIL_DOMAIN = /@rmkec\.ac\.in$/i;

const registerSchema = z.object({
  name: z.string().min(2).max(200),
  email: z
    .string()
    .email()
    .refine((email) => ALLOWED_EMAIL_DOMAIN.test(email), {
      message: 'Only @rmkec.ac.in email addresses are allowed',
    }),
  password: z.string().min(6).max(100),
  role: z.enum(['STUDENT', 'TEACHER']).default('STUDENT'),
  registerNumber: z.string().optional(),
  departmentId: z.string().optional(),
  year: z.enum(['FIRST', 'SECOND', 'THIRD', 'FOURTH']).or(z.literal('')).optional(),
  section: z.string().optional(),
  employeeId: z.string().optional(),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z
    .string()
    .email()
    .refine((email) => ALLOWED_EMAIL_DOMAIN.test(email), {
      message: 'Only @rmkec.ac.in email addresses are allowed',
    }),
  password: z.string().min(1),
});

export class AuthController {
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = registerSchema.parse(req.body);

      const existing = await prisma.user.findUnique({ where: { email: data.email } });
      if (existing) {
        throw new ValidationError('Email already registered');
      }

      const hashedPassword = await bcrypt.hash(data.password, 12);

      if (!data.departmentId) {
        throw new ValidationError('Department is required');
      }
      const dept = await prisma.department.findUnique({ where: { id: data.departmentId } });
      if (!dept) {
        throw new ValidationError('Invalid department selected');
      }

      if (data.role === 'STUDENT' && data.registerNumber) {
        const dupReg = await prisma.studentProfile.findUnique({ where: { registerNumber: data.registerNumber } });
        if (dupReg) {
          throw new ValidationError('Register number already registered');
        }
      }

      if (data.role === 'TEACHER' && data.employeeId) {
        const dupEmp = await prisma.teacherProfile.findUnique({ where: { employeeId: data.employeeId } });
        if (dupEmp) {
          throw new ValidationError('Employee ID already registered');
        }
      }

      const user = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          password: hashedPassword,
          role: data.role,
          phone: data.phone,
          ...(data.role === 'STUDENT' && {
            studentProfile: {
              create: {
                registerNumber: data.registerNumber || '',
                departmentId: data.departmentId || '',
                year: (data.year as any) || 'FIRST',
                section: data.section,
              },
            },
          }),
          ...(data.role === 'TEACHER' && {
            teacherProfile: {
              create: {
                departmentId: data.departmentId || '',
                employeeId: data.employeeId || '',
              },
            },
          }),
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });

      const token = this.generateToken(user.id, user.role);

      this.setTokenCookie(res, token);

      sendSuccess(res, { user, token }, 201);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = loginSchema.parse(req.body);

      const user = await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true, name: true, email: true, password: true, role: true, isActive: true },
      });

      if (!user || !user.isActive) {
        throw new ValidationError('Invalid email or password');
      }

      const isValid = await bcrypt.compare(data.password, user.password);
      if (!isValid) {
        throw new ValidationError('Invalid email or password');
      }

      const token = this.generateToken(user.id, user.role);

      this.setTokenCookie(res, token);

      sendSuccess(res, {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      });
    } catch (error) {
      next(error);
    }
  };

  logout = async (_req: Request, res: Response) => {
    res.clearCookie('token', {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      path: '/',
    });

    sendSuccess(res, { message: 'Logged out successfully' });
  };

  getMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          photo: true,
          studentProfile: {
            include: {
              department: true,
            },
          },
          teacherProfile: {
            include: {
              department: true,
            },
          },
          adminProfile: true,
        },
      });

      if (!user) {
        throw new AppError('User not found', 404);
      }

      sendSuccess(res, { user });
    } catch (error) {
      next(error);
    }
  };

  private generateToken(userId: string, role: string): string {
    return jwt.sign({ userId, role }, env.jwtSecret, {
      expiresIn: env.jwtExpiresIn as any,
    });
  }

  private setTokenCookie(res: Response, token: string) {
    res.cookie('token', token, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }

  requestAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name, email, password, employeeId, phone, departmentId } = req.body;

      if (!name || !email || !password || !employeeId || !departmentId) {
        throw new ValidationError('name, email, password, employeeId, and departmentId are required');
      }

      if (!/@rmkec\.ac\.in$/i.test(email)) {
        throw new ValidationError('Only @rmkec.ac.in email addresses are allowed');
      }

      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new ValidationError('Email already registered');
      }

      const existingRequest = await prisma.adminRequest.findUnique({ where: { email } });
      if (existingRequest) {
        if (existingRequest.status === 'PENDING') {
          throw new ValidationError('Admin request already pending approval');
        }
        if (existingRequest.status === 'APPROVED') {
          throw new ValidationError('Admin account already approved');
        }
      }

      const existingEmp = await prisma.adminRequest.findUnique({ where: { employeeId } });
      if (existingEmp) {
        throw new ValidationError('Employee ID already has a pending/approved request');
      }

      const dept = await prisma.department.findUnique({ where: { id: departmentId } });
      if (!dept) throw new ValidationError('Invalid department');

      const hashedPassword = await bcrypt.hash(password, 12);

      const adminRequest = await prisma.adminRequest.create({
        data: {
          name,
          email,
          password,
          employeeId,
          phone,
        },
      });

      const mainAdmins = await prisma.user.findMany({
        where: { role: 'ADMIN' },
        select: { id: true },
      });

      for (const admin of mainAdmins) {
        await prisma.notification.create({
          data: {
            userId: admin.id,
            title: 'New Admin Request',
            message: `${name} (${email}) requested admin access. Employee ID: ${employeeId}`,
            type: 'TEACHER_REMARKS',
            link: '/admin/admin-requests',
          },
        });
      }

      sendSuccess(res, {
        message: 'Admin request submitted. Wait for admin head approval.',
        requestId: adminRequest.id,
      }, 201);
    } catch (error) {
      next(error);
    }
  };
}
