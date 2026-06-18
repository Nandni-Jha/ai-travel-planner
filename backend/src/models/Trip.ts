import mongoose, { Schema, Document } from 'mongoose';

export interface IActivity {
  time: string;
  title: string;
  description: string;
  duration?: string;
  estimatedCost?: number;
}

export interface IDayItinerary {
  day: number;
  activities: IActivity[];
  notes?: string;
}

export interface IBudgetBreakdown {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  shopping?: number;
  transport?: number;
  other?: number;
}

export interface ITrip extends Document {
  userId: mongoose.Types.ObjectId;
  destination: string;
  startDate: Date;
  endDate: Date;
  numberOfDays: number;
  budgetType: 'Low' | 'Medium' | 'High';
  interests: string[];
  itinerary: IDayItinerary[];
  budgetEstimate: {
    breakdown: IBudgetBreakdown;
    totalEstimated: number;
  };
  hotels: Array<{
    name: string;
    category: string;
    pricePerNight: number;
    rating: number;
    description: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>({
  time: String,
  title: String,
  description: String,
  duration: String,
  estimatedCost: Number,
});

const dayItinerarySchema = new Schema<IDayItinerary>({
  day: Number,
  activities: [activitySchema],
  notes: String,
});

const budgetBreakdownSchema = new Schema<IBudgetBreakdown>({
  flights: Number,
  accommodation: Number,
  food: Number,
  activities: Number,
  shopping: Number,
  transport: Number,
  other: Number,
});

const tripSchema = new Schema<ITrip>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    numberOfDays: {
      type: Number,
      required: [true, 'Number of days is required'],
    },
    budgetType: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      required: [true, 'Budget type is required'],
    },
    interests: {
      type: [String],
      required: [true, 'At least one interest is required'],
    },
    itinerary: [dayItinerarySchema],
    budgetEstimate: {
      breakdown: budgetBreakdownSchema,
      totalEstimated: Number,
    },
    hotels: [
      {
        name: String,
        category: String,
        pricePerNight: Number,
        rating: Number,
        description: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for user trips lookup
tripSchema.index({ userId: 1 });

export default mongoose.model<ITrip>('Trip', tripSchema);
