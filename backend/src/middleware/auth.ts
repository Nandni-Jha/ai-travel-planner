import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger.js';

export interface AuthRequest extends Request {
  userId?: string;
  user?: {
    id: string;
    email: string;
  };
}

export function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ 
      success: false,
      message: 'Authentication required. Please provide a valid token.' 
    });
    return;
  }

  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET not configured');
      res.status(500).json({ 
        success: false,
        message: 'Server configuration error' 
      });
      return;
    }

    // Verify token and extract payload
    const decoded = jwt.verify(token, jwtSecret) as { userId: string; email: string };
    req.userId = decoded.userId;
    req.user = {
      id: decoded.userId,
      email: decoded.email,
    };
    next();
  } catch (error) {
    // Token could be invalid, expired, or tampered with
    if (error instanceof jwt.TokenExpiredError) {
      logger.warn('Token expired', { email: (error as any).decoded?.email });
      res.status(401).json({ 
        success: false,
        message: 'Your session has expired. Please log in again.' 
      });
      return;
    }
    
    if (error instanceof jwt.JsonWebTokenError) {
      logger.warn('Invalid token attempt');
    } else {
      logger.error('Token verification error', error);
    }
    
    res.status(403).json({ 
      success: false,
      message: 'Invalid or malformed token' 
    });
  }
}

export function authorizeUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.userId) {
    res.status(401).json({ 
      success: false,
      message: 'User context not found. Please authenticate first.' 
    });
    return;
  }
  next();
}
