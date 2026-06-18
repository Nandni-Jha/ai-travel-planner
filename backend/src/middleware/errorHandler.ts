import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number
  ) {
    super(message);
    Error.captureStackTrace(this, this.constructor);
  }
}

export function errorHandler(
  err: AppError | Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log full error for debugging - helps with production support
  logger.error('Error occurred', {
    path: req.path,
    method: req.method,
    error: err.message || err,
    stack: process.env.NODE_ENV === 'development' ? (err as any).stack : undefined,
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Handle Mongoose validation errors - provide helpful first error
  if (err.name === 'ValidationError') {
    const validationErr = err as any;
    const firstField = Object.values(validationErr.errors)[0] as any;
    const userMessage = firstField?.message || 'Validation failed';
    res.status(400).json({
      success: false,
      message: userMessage,
    });
    return;
  }

  // Handle Mongoose duplicate key errors - tell user which field is duplicate
  if (err.name === 'MongoServerError' && 'code' in err && err.code === 11000) {
    const mongoErr = err as any;
    const field = Object.keys(mongoErr.keyPattern || {})[0] || 'field';
    res.status(400).json({
      success: false,
      message: `This ${field} is already registered`,
    });
    return;
  }

  // Catch-all for unexpected errors - don't leak server implementation details
  const statusCode = (err as any).statusCode || 500;
  const message = process.env.NODE_ENV === 'development' 
    ? err.message 
    : 'An unexpected error occurred. Please try again later.';
  res.status(statusCode).json({
    success: false,
    message,
  });
}
