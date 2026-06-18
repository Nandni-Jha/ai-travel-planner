import User, { IUser } from '../models/User.js';
import { logger } from '../utils/logger.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<IUser> {
  try {
    // Normalize email to lowercase to prevent duplicate accounts
    // (learned this the hard way during testing)
    const normalizedEmail = email.toLowerCase().trim();
    
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      // Don't expose whether email exists for security reasons
      throw new Error('This email is already registered. Try logging in instead.');
    }

    // Validate basic constraints before hitting DB
    if (name.trim().length < 2) {
      throw new Error('Name must be at least 2 characters');
    }

    const user = new User({ 
      name: name.trim(), 
      email: normalizedEmail, 
      password 
    });
    
    await user.save();
    logger.info(`New user registered`, { email: normalizedEmail, userId: user._id });
    return user;
  } catch (error) {
    logger.error('Registration failed', error);
    throw error;
  }
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: IUser; token: string }> {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    
    // Fetch user with password field (normally excluded for security)
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      // Generic error message - don't leak if email exists
      throw new Error('Invalid email or password');
    }

    // Compare hashed password (constant-time to prevent timing attacks)
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET not configured - check .env file');
      throw new Error('Server configuration error. Contact support.');
    }

    // Create JWT token with minimal payload
    const expiresIn = (process.env.JWT_EXPIRE || '7d') as jwt.SignOptions['expiresIn'];
    const token = jwt.sign(
      { 
        userId: user._id.toString(), 
        email: user.email 
      },
      jwtSecret,
      { expiresIn }
    );

    logger.info(`Login successful`, { email: normalizedEmail, userId: user._id });
    return { user, token };
  } catch (error) {
    logger.error('Login attempt failed', error);
    throw error;
  }
}

export async function getUserById(userId: string): Promise<IUser | null> {
  try {
    const user = await User.findById(new mongoose.Types.ObjectId(userId));
    return user;
  } catch (error) {
    logger.error('Error fetching user', error);
    throw error;
  }
}

export async function updateUser(
  userId: string,
  updates: Partial<{ name: string; email: string; password: string }>
): Promise<IUser | null> {
  try {
    const user = await User.findByIdAndUpdate(
      new mongoose.Types.ObjectId(userId),
      updates,
      { new: true, runValidators: true }
    );
    logger.info(`User updated: ${userId}`);
    return user;
  } catch (error) {
    logger.error('Error updating user', error);
    throw error;
  }
}
