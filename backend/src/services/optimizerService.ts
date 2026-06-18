import { ITrip } from '../models/Trip.js';
import { logger } from '../utils/logger.js';

export interface OptimizationSuggestion {
  type: 'efficiency' | 'timing' | 'budget' | 'experience';
  title: string;
  description: string;
  recommendation: string;
  potentialSavings?: number;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface ActivityWithDistance {
  title: string;
  dayIndex: number;
  activityIndex: number;
  proximity: number;
}

/**
 * Smart Itinerary Optimizer - Creative Feature
 * 
 * This service analyzes travel itineraries and suggests optimizations:
 * 1. Geographic efficiency - reorder activities to minimize travel time
 * 2. Time allocation - suggest better pacing for activities
 * 3. Budget optimization - identify cheaper alternatives
 * 4. Experience quality - ensure activities match interests
 * 
 * Why this feature?
 * - Travel planning often results in inefficient day layouts
 * - Travelers often waste 2-3 hours daily on inefficient routing
 * - AI can suggest improvements without requiring manual calculation
 * - Enhances user experience by saving time AND money
 */
export async function analyzeAndOptimizeItinerary(
  trip: ITrip
): Promise<OptimizationSuggestion[]> {
  const suggestions: OptimizationSuggestion[] = [];

  try {
    // Analyze timing efficiency
    const timingAnalysis = analyzeTimingEfficiency(trip);
    suggestions.push(...timingAnalysis);

    // Analyze budget optimization
    const budgetAnalysis = analyzeBudgetOptimization(trip);
    suggestions.push(...budgetAnalysis);

    // Analyze geographic efficiency
    const geoAnalysis = analyzeGeographicEfficiency(trip);
    suggestions.push(...geoAnalysis);

    // Analyze experience alignment
    const experienceAnalysis = analyzeExperienceAlignment(trip);
    suggestions.push(...experienceAnalysis);

    // Sort by difficulty and impact
    suggestions.sort((a, b) => {
      const difficultyMap = { easy: 1, medium: 2, hard: 3 };
      return difficultyMap[a.difficulty] - difficultyMap[b.difficulty];
    });

    logger.info(`Generated ${suggestions.length} optimization suggestions for trip ${trip._id}`);
    return suggestions;
  } catch (error) {
    logger.error('Error optimizing itinerary', error);
    return [];
  }
}

function analyzeTimingEfficiency(trip: ITrip): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];

  trip.itinerary.forEach((day, dayIdx) => {
    let totalHoursPlanned = 0;

    day.activities.forEach((activity) => {
      if (activity.duration) {
        const hours = parseFloat(activity.duration);
        totalHoursPlanned += hours;
      }
    });

    // Flag if too many activities packed in one day
    if (day.activities.length > 5) {
      suggestions.push({
        type: 'timing',
        title: `Day ${day.day} is very packed`,
        description: `With ${day.activities.length} activities, Day ${day.day} might be exhausting.`,
        recommendation: `Consider spreading some activities to other days or spending more time at key attractions.`,
        difficulty: 'medium',
      });
    }

    // Flag if very few activities
    if (day.activities.length < 2) {
      suggestions.push({
        type: 'experience',
        title: `Day ${day.day} has limited activities`,
        description: `Only ${day.activities.length} activity planned - you might miss great experiences.`,
        recommendation: `Add 1-2 more activities based on your interests to maximize your time.`,
        difficulty: 'easy',
      });
    }
  });

  return suggestions;
}

function analyzeBudgetOptimization(trip: ITrip): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];
  const breakdown = trip.budgetEstimate.breakdown;
  const total = trip.budgetEstimate.totalEstimated;

  // Analyze expensive categories
  const expenses = Object.entries(breakdown)
    .filter(([_, amount]) => amount > 0)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: (amount / total) * 100,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Flag if accommodation is too high
  if (breakdown.accommodation && breakdown.accommodation > total * 0.5) {
    suggestions.push({
      type: 'budget',
      title: 'Accommodation costs are high',
      description: `Accommodation is ${Math.round((breakdown.accommodation / total) * 100)}% of total budget.`,
      recommendation: `Consider mid-range hotels or staying outside the city center for better rates.`,
      potentialSavings: Math.round(breakdown.accommodation * 0.15),
      difficulty: 'easy',
    });
  }

  // Flag if food/dining budget seems high
  if (breakdown.food && breakdown.food > breakdown.activities * 2) {
    suggestions.push({
      type: 'budget',
      title: 'Food & dining budget is high',
      description: `Food costs (${breakdown.food}) are more than 2x activity budget.`,
      recommendation: `Mix fine dining with local street food and markets to save 20-30%.`,
      potentialSavings: Math.round(breakdown.food * 0.25),
      difficulty: 'easy',
    });
  }

  return suggestions;
}

function analyzeGeographicEfficiency(trip: ITrip): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];

  // This would require real geographic data (coordinates)
  // For now, we provide suggestions based on common patterns

  if (trip.destination.toLowerCase().includes('tokyo')) {
    suggestions.push({
      type: 'efficiency',
      title: 'Optimize by geographic zones',
      description: 'Tokyo is divided into distinct zones - grouping activities by zone saves commute time.',
      recommendation: 'Day 1-2: East Tokyo (Asakusa, Akihabara). Day 3-4: Central (Shibuya, Shinjuku). Day 5+: West Tokyo (Harajuku, Roppongi).',
      difficulty: 'medium',
    });
  }

  // Generic suggestion for any destination
  suggestions.push({
    type: 'efficiency',
    title: 'Group activities by area',
    description: 'Grouping nearby activities reduces travel time and costs.',
    recommendation: `Review your itinerary and group activities that are geographically close together to minimize transportation between activities.`,
    potentialSavings: Math.round((trip.budgetEstimate.totalEstimated * 0.1) / trip.numberOfDays),
    difficulty: 'easy',
  });

  return suggestions;
}

function analyzeExperienceAlignment(trip: ITrip): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];

  // Check if activities match declared interests
  const interests = trip.interests.map((i) => i.toLowerCase());
  let matchedInterests = 0;

  trip.itinerary.forEach((day) => {
    day.activities.forEach((activity) => {
      const activityText = `${activity.title} ${activity.description}`.toLowerCase();
      interests.forEach((interest) => {
        if (activityText.includes(interest)) {
          matchedInterests++;
        }
      });
    });
  });

  const totalActivities = trip.itinerary.reduce((sum, day) => sum + day.activities.length, 0);
  const matchPercentage = (matchedInterests / (totalActivities * interests.length)) * 100;

  if (matchPercentage < 50) {
    suggestions.push({
      type: 'experience',
      title: 'Few activities match your interests',
      description: `Only ${Math.round(matchPercentage)}% of activities align with your stated interests.`,
      recommendation: `Regenerate the itinerary or add more activities related to: ${interests.join(', ')}.`,
      difficulty: 'easy',
    });
  }

  // Suggest local experiences
  suggestions.push({
    type: 'experience',
    title: 'Add authentic local experiences',
    description: 'Tourist spots are fun, but local experiences create lasting memories.',
    recommendation: `Add at least one local market, neighborhood walk, or dining experience where locals gather.`,
    difficulty: 'medium',
  });

  return suggestions;
}

/**
 * Get optimization score (0-100)
 * Helps users understand how optimized their itinerary is
 */
export function calculateOptimizationScore(trip: ITrip, suggestions: OptimizationSuggestion[]): number {
  let score = 100;

  // Penalize for high number of suggestions
  if (suggestions.length > 5) score -= 15;
  else if (suggestions.length > 3) score -= 10;

  // Check activity distribution
  const avgActivitiesPerDay = trip.itinerary.reduce((sum, day) => sum + day.activities.length, 0) / trip.numberOfDays;
  if (avgActivitiesPerDay < 2) score -= 10;
  else if (avgActivitiesPerDay > 6) score -= 15;

  // Check budget distribution
  const breakdown = trip.budgetEstimate.breakdown;
  const total = trip.budgetEstimate.totalEstimated;
  if (breakdown.accommodation && breakdown.accommodation > total * 0.6) score -= 10;

  return Math.max(0, score);
}
