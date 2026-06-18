import Trip, { IActivity, ITrip } from '../models/Trip.js';
import { logger } from '../utils/logger.js';
import { generateItinerary, estimateBudget, suggestHotels, regenerateDay } from './llmService.js';
import mongoose from 'mongoose';

export async function createTrip(
  userId: string,
  tripData: {
    destination: string;
    startDate: Date;
    endDate: Date;
    numberOfDays: number;
    budgetType: 'Low' | 'Medium' | 'High';
    interests: string[];
  }
): Promise<ITrip> {
  try {
    // Parallel execution - these don't depend on each other
    // so run simultaneously to save ~500ms
    const [itinerary, budgetEstimate, hotels] = await Promise.all([
      generateItinerary({
        destination: tripData.destination,
        numberOfDays: tripData.numberOfDays,
        interests: tripData.interests,
        budgetType: tripData.budgetType,
      }),
      estimateBudget({
        destination: tripData.destination,
        numberOfDays: tripData.numberOfDays,
        budgetType: tripData.budgetType,
        interests: tripData.interests,
      }),
      suggestHotels({
        destination: tripData.destination,
        numberOfDays: tripData.numberOfDays,
        budgetType: tripData.budgetType,
      }),
    ]);

    // Validate LLM responses came back (providers can timeout or return empty data)
    if (!itinerary || itinerary.length === 0) {
      throw new Error('Failed to generate itinerary. Please try again.');
    }

    const trip = new Trip({
      userId: new mongoose.Types.ObjectId(userId),
      destination: tripData.destination,
      startDate: tripData.startDate,
      endDate: tripData.endDate,
      numberOfDays: tripData.numberOfDays,
      budgetType: tripData.budgetType,
      interests: tripData.interests,
      itinerary,
      budgetEstimate: {
        breakdown: budgetEstimate,
        totalEstimated: budgetEstimate.total,
      },
      hotels,
    });

    await trip.save();
    logger.info(`Trip created successfully`, { 
      userId, 
      tripId: trip._id, 
      destination: tripData.destination 
    });
    return trip;
  } catch (error) {
    // These errors should be user-friendly since they come from LLM or network
    logger.error('Trip creation failed', { userId, destination: tripData.destination, error });
    throw error;
  }
}

export async function getUserTrips(userId: string): Promise<ITrip[]> {
  try {
    const trips = await Trip.find({ userId: new mongoose.Types.ObjectId(userId) }).sort({ createdAt: -1 });
    return trips;
  } catch (error) {
    logger.error('Error fetching user trips', error);
    throw error;
  }
}

export async function getTripById(tripId: string, userId: string): Promise<ITrip | null> {
  try {
    const trip = await Trip.findOne({
      _id: new mongoose.Types.ObjectId(tripId),
      userId: new mongoose.Types.ObjectId(userId),
    });

    // Silently return null rather than throw - let controller decide HTTP status
    if (!trip) {
      return null;
    }

    return trip;
  } catch (error) {
    // If tripId is invalid ObjectId format, Mongoose throws
    logger.error('Error fetching trip', { tripId, userId, error });
    return null;
  }
}

export async function updateItinerary(
  tripId: string,
  userId: string,
  day: number,
  instructions: string
): Promise<ITrip | null> {
  try {
    const trip = await getTripById(tripId, userId);
    if (!trip) {
      throw new Error('Trip not found');
    }

    if (day < 1 || day > trip.itinerary.length) {
      throw new Error('Day not found');
    }

    const updatedDay = await regenerateDay(trip.itinerary[day - 1], {
      destination: trip.destination,
      numberOfDays: trip.numberOfDays,
      interests: trip.interests,
      budgetType: trip.budgetType,
      day,
      instructions,
    });

    trip.itinerary[day - 1] = updatedDay;
    await trip.save();

    logger.info(`Updated day ${day} of trip ${tripId}`);
    return trip;
  } catch (error) {
    logger.error('Error updating itinerary', error);
    throw error;
  }
}

export async function addActivity(
  tripId: string,
  userId: string,
  day: number,
  activity: IActivity
): Promise<ITrip | null> {
  try {
    const trip = await getTripById(tripId, userId);
    if (!trip) {
      throw new Error('Trip not found');
    }

    if (day < 1 || day > trip.itinerary.length) {
      throw new Error('Day not found');
    }

    trip.itinerary[day - 1].activities.push(activity);
    await trip.save();

    logger.info(`Added activity to day ${day} for trip ${tripId}`);
    return trip;
  } catch (error) {
    logger.error('Error adding activity', error);
    throw error;
  }
}

export async function removeActivity(
  tripId: string,
  userId: string,
  day: number,
  activityIndex: number
): Promise<ITrip | null> {
  try {
    const trip = await getTripById(tripId, userId);
    if (!trip) {
      throw new Error('Trip not found');
    }

    if (!trip.itinerary[day - 1] || !trip.itinerary[day - 1].activities[activityIndex]) {
      throw new Error('Activity not found');
    }

    trip.itinerary[day - 1].activities.splice(activityIndex, 1);
    await trip.save();

    logger.info(`Removed activity ${activityIndex} from day ${day} for trip ${tripId}`);
    return trip;
  } catch (error) {
    logger.error('Error removing activity', error);
    throw error;
  }
}

export async function updateActivity(
  tripId: string,
  userId: string,
  day: number,
  activityIndex: number,
  updatedActivity: Record<string, unknown>
): Promise<ITrip | null> {
  try {
    const trip = await getTripById(tripId, userId);
    if (!trip) {
      throw new Error('Trip not found');
    }

    if (!trip.itinerary[day - 1] || !trip.itinerary[day - 1].activities[activityIndex]) {
      throw new Error('Activity not found');
    }

    trip.itinerary[day - 1].activities[activityIndex] = {
      ...trip.itinerary[day - 1].activities[activityIndex],
      ...updatedActivity,
    };

    await trip.save();
    logger.info(`Updated activity for trip ${tripId}`);
    return trip;
  } catch (error) {
    logger.error('Error updating activity', error);
    throw error;
  }
}

export async function deleteTrip(tripId: string, userId: string): Promise<void> {
  try {
    const result = await Trip.deleteOne({
      _id: new mongoose.Types.ObjectId(tripId),
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (result.deletedCount === 0) {
      throw new Error('Trip not found or you do not have access to delete it');
    }

    logger.info(`Deleted trip ${tripId} for user ${userId}`);
  } catch (error) {
    logger.error('Error deleting trip', error);
    throw error;
  }
}
