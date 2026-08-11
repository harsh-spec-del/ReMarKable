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
  role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']).default('STUDENT'),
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

      if (data.role !== 'ADMIN') {
        if (!data.departmentId) {
          throw new ValidationError('Department is required');
        }
        const dept = await prisma.department.findUnique({ where: { id: data.departmentId } });
        if (!dept) {
          throw new ValidationError('Invalid department selected');
        }
      }

      if (data.role === 'STUDENT' && data.registerNumber) {
        const dupReg = await prisma.studentProfile.findUnique({ where: { registerNumber: data.registerNumber } });
        if (dupReg) {
          throw new ValidationError('Register number already registered');
        }
      }

      if (data.role !== 'STUDENT' && data.employeeId) {
        const dupEmp =
          data.role === 'TEACHER'
            ? await prisma.teacherProfile.findUnique({ where: { employeeId: data.employeeId } })
            : await prisma.adminProfile.findUnique({ where: { employeeId: data.employeeId } });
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
          ...(data.role === 'ADMIN' && {
            adminProfile: {
              create: {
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
}
