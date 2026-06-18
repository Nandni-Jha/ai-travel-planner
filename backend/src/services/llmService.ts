import OpenAI from 'openai';
import { logger } from '../utils/logger.js';

const AI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

interface ItineraryRequest {
  destination: string;
  numberOfDays: number;
  interests: string[];
  budgetType: string;
}

interface Activity {
  time: string;
  title: string;
  description: string;
  duration?: string;
  estimatedCost?: number;
}

interface DayItinerary {
  day: number;
  activities: Activity[];
  notes?: string;
}

interface BudgetRequest {
  destination: string;
  numberOfDays: number;
  budgetType: string;
  interests: string[];
}

interface BudgetEstimate {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  shopping: number;
  transport: number;
  other: number;
  total: number;
}

interface HotelRequest {
  destination: string;
  numberOfDays: number;
  budgetType: string;
}

interface Hotel {
  name: string;
  category: string;
  pricePerNight: number;
  rating: number;
  description: string;
}

function getClient(): OpenAI | null {
  if (!process.env.OPENAI_API_KEY) {
    logger.warn('OPENAI_API_KEY missing; using deterministic travel planner fallback');
    return null;
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function stripJsonMarkdown(text: string): string {
  const trimmed = text.trim();
  if (!trimmed.startsWith('```')) {
    return trimmed;
  }

  return trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function completeJson<T>(prompt: string, fallback: T): Promise<T> {
  const client = getClient();
  if (!client) {
    return fallback;
  }

  const response = await client.chat.completions.create({
    model: AI_MODEL,
    temperature: 0.7,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are a travel planning agent. Return only valid JSON matching the requested schema. Use realistic but clearly estimated prices in USD.',
      },
      { role: 'user', content: prompt },
    ],
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error('AI provider returned an empty response');
  }

  return JSON.parse(stripJsonMarkdown(text)) as T;
}

function budgetMultiplier(budgetType: string): number {
  if (budgetType === 'Low') return 0.8;
  if (budgetType === 'High') return 1.8;
  return 1.2;
}

function fallbackItinerary(request: ItineraryRequest): DayItinerary[] {
  const interestText = request.interests.join(', ');

  return Array.from({ length: request.numberOfDays }, (_, index) => {
    const day = index + 1;
    return {
      day,
      activities: [
        {
          time: '09:00 AM',
          title: `${request.destination} neighborhood walk`,
          description: `Explore a well-known local area with stops tailored to ${interestText}.`,
          duration: '2 hours',
          estimatedCost: 15 * budgetMultiplier(request.budgetType),
        },
        {
          time: '12:30 PM',
          title: 'Local food stop',
          description: `Try a popular lunch spot that fits a ${request.budgetType.toLowerCase()} budget.`,
          duration: '1.5 hours',
          estimatedCost: 25 * budgetMultiplier(request.budgetType),
        },
        {
          time: '03:00 PM',
          title: `${request.interests[index % request.interests.length]} experience`,
          description: `Add a focused activity for travelers interested in ${request.interests[index % request.interests.length]}.`,
          duration: '2 hours',
          estimatedCost: 35 * budgetMultiplier(request.budgetType),
        },
      ],
      notes: 'Fallback itinerary generated because the AI provider was unavailable.',
    };
  });
}

function fallbackBudget(request: BudgetRequest): BudgetEstimate {
  const multiplier = budgetMultiplier(request.budgetType);
  const accommodation = Math.round(85 * request.numberOfDays * multiplier);
  const food = Math.round(45 * request.numberOfDays * multiplier);
  const activities = Math.round(40 * request.numberOfDays * multiplier);
  const transport = Math.round(20 * request.numberOfDays * multiplier);
  const shopping = request.interests.includes('Shopping')
    ? Math.round(30 * request.numberOfDays * multiplier)
    : Math.round(10 * request.numberOfDays * multiplier);
  const flights = Math.round(350 * multiplier);
  const other = Math.round(50 * multiplier);

  return {
    flights,
    accommodation,
    food,
    activities,
    shopping,
    transport,
    other,
    total: flights + accommodation + food + activities + shopping + transport + other,
  };
}

function fallbackHotels(request: HotelRequest): Hotel[] {
  const multiplier = budgetMultiplier(request.budgetType);

  return [
    {
      name: `${request.destination} Central Stay`,
      category: 'Budget',
      pricePerNight: Math.round(55 * multiplier),
      rating: 4.1,
      description: 'A practical, well-located option for travelers who want easy transit access.',
    },
    {
      name: `${request.destination} Garden Hotel`,
      category: 'Mid-Range',
      pricePerNight: Math.round(110 * multiplier),
      rating: 4.4,
      description: 'Balanced comfort, reliable amenities, and strong traveler ratings.',
    },
    {
      name: `${request.destination} Grand Palace`,
      category: 'Luxury',
      pricePerNight: Math.round(230 * multiplier),
      rating: 4.8,
      description: 'A premium stay with polished service and destination-focused concierge support.',
    },
  ];
}

export async function generateItinerary(request: ItineraryRequest): Promise<DayItinerary[]> {
  const fallback = fallbackItinerary(request);

  try {
    const prompt = `Create a ${request.numberOfDays}-day itinerary for ${request.destination}.
Preferences:
- Budget: ${request.budgetType}
- Interests: ${request.interests.join(', ')}

Return this JSON object:
{
  "itinerary": [
    {
      "day": 1,
      "activities": [
        {
          "time": "09:00 AM",
          "title": "Activity name",
          "description": "One concise sentence",
          "duration": "2 hours",
          "estimatedCost": 25
        }
      ],
      "notes": "One concise planning note"
    }
  ]
}`;

    const data = await completeJson<{ itinerary: DayItinerary[] }>(prompt, { itinerary: fallback });
    if (!Array.isArray(data.itinerary) || data.itinerary.length === 0) {
      throw new Error('Invalid itinerary structure from AI provider');
    }

    return data.itinerary;
  } catch (error) {
    logger.error('Itinerary generation failed; using fallback', {
      destination: request.destination,
      error,
    });
    return fallback;
  }
}

export async function estimateBudget(request: BudgetRequest): Promise<BudgetEstimate> {
  const fallback = fallbackBudget(request);

  try {
    const prompt = `Estimate a ${request.numberOfDays}-day ${request.budgetType} budget for ${request.destination}.
Interests: ${request.interests.join(', ')}.

Return this JSON object with USD numbers and include a computed total:
{
  "budget": {
    "flights": 400,
    "accommodation": 300,
    "food": 150,
    "activities": 100,
    "shopping": 50,
    "transport": 60,
    "other": 40,
    "total": 1100
  }
}`;

    const data = await completeJson<{ budget: BudgetEstimate }>(prompt, { budget: fallback });
    const budget = data.budget;
    const total =
      budget.flights +
      budget.accommodation +
      budget.food +
      budget.activities +
      (budget.shopping || 0) +
      (budget.transport || 0) +
      (budget.other || 0);

    return { ...budget, total };
  } catch (error) {
    logger.error('Budget estimation failed; using fallback', error);
    return fallback;
  }
}

export async function suggestHotels(request: HotelRequest): Promise<Hotel[]> {
  const fallback = fallbackHotels(request);

  try {
    const prompt = `Suggest 3 hotels in ${request.destination} for a ${request.numberOfDays}-night trip with ${request.budgetType} budget.

Return this JSON object:
{
  "hotels": [
    {
      "name": "Hotel name",
      "category": "Budget | Mid-Range | Luxury",
      "pricePerNight": 120,
      "rating": 4.5,
      "description": "Two concise sentences"
    }
  ]
}`;

    const data = await completeJson<{ hotels: Hotel[] }>(prompt, { hotels: fallback });
    if (!Array.isArray(data.hotels) || data.hotels.length === 0) {
      throw new Error('Invalid hotel structure from AI provider');
    }

    return data.hotels;
  } catch (error) {
    logger.error('Hotel suggestions failed; using fallback', error);
    return fallback;
  }
}

export async function regenerateDay(
  currentDay: DayItinerary,
  request: ItineraryRequest & { day: number; instructions: string }
): Promise<DayItinerary> {
  const fallback = {
    ...fallbackItinerary({ ...request, numberOfDays: 1 })[0],
    day: request.day,
    notes: `Regenerated with: ${request.instructions}`,
  };

  try {
    const prompt = `Regenerate Day ${request.day} for a trip to ${request.destination}.
Budget: ${request.budgetType}
Interests: ${request.interests.join(', ')}
Current day:
${JSON.stringify(currentDay)}
User request: ${request.instructions}

Return this JSON object:
{
  "day": {
    "day": ${request.day},
    "activities": [
      {
        "time": "09:00 AM",
        "title": "Activity name",
        "description": "One concise sentence",
        "duration": "2 hours",
        "estimatedCost": 25
      }
    ],
    "notes": "One concise planning note"
  }
}`;

    const data = await completeJson<{ day: DayItinerary }>(prompt, { day: fallback });
    return { ...data.day, day: request.day };
  } catch (error) {
    logger.error('Day regeneration failed; using fallback', error);
    return fallback;
  }
}
