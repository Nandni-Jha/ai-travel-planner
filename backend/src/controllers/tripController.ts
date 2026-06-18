import { Response } from 'express';
import * as tripService from '../services/tripService.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthRequest } from '../middleware/auth.js';
import { calculateDays } from '../utils/validators.js';

export async function createTrip(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const { destination, startDate, endDate, budgetType, interests } = req.body;

    if (!destination || !startDate || !endDate || !budgetType || !interests) {
      throw new AppError('All fields are required', 400);
    }

    if (!Array.isArray(interests) || interests.length === 0) {
      throw new AppError('At least one interest must be provided', 400);
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      throw new AppError('Start date must be before end date', 400);
    }

    const numberOfDays = calculateDays(start, end);

    const trip = await tripService.createTrip(userId, {
      destination,
      startDate: start,
      endDate: end,
      numberOfDays,
      budgetType,
      interests,
    });

    res.status(201).json({
      success: true,
      message: 'Trip created successfully',
      data: trip,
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
        message: (error as Error).message || 'Failed to create trip',
      });
    }
  }
}

export async function getMyTrips(req: AuthRequest, res: Response): Promise<void> {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    const trips = await tripService.getUserTrips(userId);

    res.status(200).json({
      success: true,
      data: trips,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message || 'Failed to fetch trips',
    });
  }
}

export async function getTripById(req: AuthRequest, res: Response): Promise<void> {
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

    res.status(200).json({
      success: true,
      data: trip,
    });
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      res.status(404).json({
        success: false,
        message: (error as Error).message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: (error as Error).message || 'Failed to fetch trip',
      });
    }
  }
}

export async function updateItinerary(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { tripId } = req.params;
    const { day, instructions } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    if (!day || !instructions) {
      throw new AppError('Day and instructions are required', 400);
    }

    const trip = await tripService.updateItinerary(tripId, userId, day, instructions);

    res.status(200).json({
      success: true,
      message: 'Itinerary updated successfully',
      data: trip,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message || 'Failed to update itinerary',
    });
  }
}

export async function updateActivity(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { tripId } = req.params;
    const { day, activityIndex, activity } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    if (!day || activityIndex === undefined || !activity) {
      throw new AppError('Day, activityIndex, and activity data are required', 400);
    }

    const trip = await tripService.updateActivity(tripId, userId, day, activityIndex, activity);

    res.status(200).json({
      success: true,
      message: 'Activity updated successfully',
      data: trip,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message || 'Failed to update activity',
    });
  }
}

export async function addActivity(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { tripId } = req.params;
    const { day, activity } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    if (!day || !activity?.time || !activity?.title || !activity?.description) {
      throw new AppError('Day, time, title, and description are required', 400);
    }

    const trip = await tripService.addActivity(tripId, userId, day, activity);

    res.status(200).json({
      success: true,
      message: 'Activity added successfully',
      data: trip,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message || 'Failed to add activity',
    });
  }
}

export async function removeActivity(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { tripId } = req.params;
    const { day, activityIndex } = req.body;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    if (!day || activityIndex === undefined) {
      throw new AppError('Day and activityIndex are required', 400);
    }

    const trip = await tripService.removeActivity(tripId, userId, day, activityIndex);

    res.status(200).json({
      success: true,
      message: 'Activity removed successfully',
      data: trip,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: (error as Error).message || 'Failed to remove activity',
    });
  }
}

export async function deleteTrip(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { tripId } = req.params;
    const userId = req.userId;

    if (!userId) {
      throw new AppError('User not authenticated', 401);
    }

    await tripService.deleteTrip(tripId, userId);

    res.status(200).json({
      success: true,
      message: 'Trip deleted successfully',
    });
  } catch (error) {
    if ((error as Error).message.includes('not found')) {
      res.status(404).json({
        success: false,
        message: (error as Error).message,
      });
    } else {
      res.status(500).json({
        success: false,
        message: (error as Error).message || 'Failed to delete trip',
      });
    }
  }
}
