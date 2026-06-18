import { Response } from 'express';
import * as optimizerService from '../services/optimizerService.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';
import * as tripService from '../services/tripService.js';

export async function optimizeTrip(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { tripId } = req.params;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const trip = await tripService.getTripById(tripId, userId);
    if (!trip) {
      throw new AppError('Trip not found', 404);
    }

    const suggestions = await optimizerService.analyzeAndOptimizeItinerary(trip);
    const optimizationScore = optimizerService.calculateOptimizationScore(trip, suggestions);

    res.status(200).json({
      success: true,
      data: {
        suggestions,
        optimizationScore,
        totalSuggestions: suggestions.length,
      },
    });
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: (error as Error).message || 'Failed to optimize trip',
      });
    }
  }
}
