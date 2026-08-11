import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { ZodError } from 'zod';
import multer from 'multer';

interface PrismaError extends Error {
  code?: string;
  meta?: Record<string, unknown>;
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
    });
  }

  if (err instanceof ZodError) {
    const messages = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
    return res.status(400).json({
      success: false,
      error: messages.join('; '),
    });
  }

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      error: err.message,
    });
  }

  const prismaErr = err as PrismaError;
  if (prismaErr.code === 'P2002') {
    const field = Array.isArray(prismaErr.meta?.target)
      ? (prismaErr.meta?.target[0] as string)
      : 'record';
    return res.status(409).json({
      success: false,
      error: `${field} already exists`,
    });
  }

  if (prismaErr.code === 'P2003') {
    return res.status(409).json({
      success: false,
      error: 'Operation blocked by existing related data',
    });
  }

  if (prismaErr.code === 'P2025') {
    return res.status(404).json({
      success: false,
      error: 'Record not found',
    });
  }

  console.error('Unhandled error:', err);

  return res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
}
