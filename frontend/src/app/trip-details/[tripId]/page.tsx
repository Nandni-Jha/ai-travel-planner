'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import ItineraryDisplay from '@/components/ItineraryDisplay';
import BudgetEstimate from '@/components/BudgetEstimate';
import HotelSuggestions from '@/components/HotelSuggestions';
import OptimizationPanel from '@/components/OptimizationPanel';
import { tripAPI } from '@/services/api';
import { useProtectedRoute } from '@/hooks/useAuth';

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

interface Hotel {
  name: string;
  category: string;
  pricePerNight: number;
  rating: number;
  description: string;
}

interface Trip {
  _id: string;
  destination: string;
  numberOfDays: number;
  budgetType: string;
  startDate: string;
  endDate: string;
  itinerary: DayItinerary[];
  budgetEstimate: {
    breakdown: {
      flights: number;
      accommodation: number;
      food: number;
      activities: number;
      shopping?: number;
      transport?: number;
      other?: number;
    };
    totalEstimated: number;
  };
  hotels: Hotel[];
}

const emptyActivity: Activity = {
  time: '09:00 AM',
  title: '',
  description: '',
  duration: '',
  estimatedCost: 0,
};

export default function TripDetailsPage() {
  const { isLoading } = useProtectedRoute();
  const params = useParams();
  const router = useRouter();
  const tripId = params.tripId as string;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null);
  const [editingActivity, setEditingActivity] = useState<{
    day: number;
    activityIndex?: number;
  } | null>(null);
  const [activityForm, setActivityForm] = useState<Activity>(emptyActivity);

  useEffect(() => {
    if (!isLoading && tripId) {
      fetchTrip();
    }
  }, [isLoading, tripId]);

  const fetchTrip = async () => {
    try {
      const response = await tripAPI.getTripById(tripId);
      setTrip(response.data.data);
    } catch (error) {
      console.error('Failed to fetch trip', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerateDay = async (day: number) => {
    const instructions = prompt(`Enter what you'd like to change for Day ${day}:`);
    if (!instructions) return;

    setRegeneratingDay(day);
    try {
      const response = await tripAPI.updateItinerary(tripId, {
        day,
        instructions,
      });
      setTrip(response.data.data);
    } catch (error) {
      console.error('Failed to regenerate day', error);
      alert('Failed to regenerate day');
    } finally {
      setRegeneratingDay(null);
    }
  };

  const openAddActivity = (day: number) => {
    setEditingActivity({ day });
    setActivityForm(emptyActivity);
  };

  const openEditActivity = (day: number, activityIndex: number) => {
    const activity = trip?.itinerary
      .find((item) => item.day === day)
      ?.activities[activityIndex];
    if (!activity) return;

    setEditingActivity({ day, activityIndex });
    setActivityForm({
      time: activity.time,
      title: activity.title,
      description: activity.description,
      duration: activity.duration || '',
      estimatedCost: activity.estimatedCost || 0,
    });
  };

  const handleSaveActivity = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingActivity) return;

    const activity = {
      ...activityForm,
      estimatedCost: Number(activityForm.estimatedCost) || 0,
    };

    try {
      const response =
        editingActivity.activityIndex === undefined
          ? await tripAPI.addActivity(tripId, {
              day: editingActivity.day,
              activity,
            })
          : await tripAPI.updateActivity(tripId, {
              day: editingActivity.day,
              activityIndex: editingActivity.activityIndex,
              activity,
            });

      setTrip(response.data.data);
      setEditingActivity(null);
    } catch (error) {
      console.error('Failed to save activity', error);
      alert('Failed to save activity');
    }
  };

  const handleRemoveActivity = async (day: number, activityIndex: number) => {
    if (!confirm('Remove this activity from the itinerary?')) return;

    try {
      const response = await tripAPI.removeActivity(tripId, { day, activityIndex });
      setTrip(response.data.data);
    } catch (error) {
      console.error('Failed to remove activity', error);
      alert('Failed to remove activity');
    }
  };

  if (isLoading || loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!trip) {
    return <div className="text-center py-12">Trip not found</div>;
  }

  return (
    <div>
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{trip.destination}</h1>
          <p className="text-gray-600">
            {trip.numberOfDays} days | {trip.budgetType} Budget |{' '}
            {new Date(trip.startDate).toDateString()} to{' '}
            {new Date(trip.endDate).toDateString()}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <ItineraryDisplay
              itinerary={trip.itinerary}
              onRegenerateDay={handleRegenerateDay}
              onAddActivity={openAddActivity}
              onEditActivity={openEditActivity}
              onRemoveActivity={handleRemoveActivity}
              busyDay={regeneratingDay}
            />
          </div>
          <div className="space-y-6">
            <OptimizationPanel tripId={trip._id} />
            <BudgetEstimate
              breakdown={trip.budgetEstimate.breakdown}
              total={trip.budgetEstimate.totalEstimated}
            />
            <HotelSuggestions hotels={trip.hotels} />
          </div>
        </div>
      </div>

      {editingActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <form
            onSubmit={handleSaveActivity}
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="mb-4">
              <h2 className="text-xl font-bold">
                {editingActivity.activityIndex === undefined ? 'Add Activity' : 'Edit Activity'}
              </h2>
              <p className="text-sm text-gray-600">Day {editingActivity.day}</p>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="block text-sm font-medium text-gray-700">Time</span>
                  <input
                    value={activityForm.time}
                    onChange={(event) =>
                      setActivityForm((prev) => ({ ...prev, time: event.target.value }))
                    }
                    className="mt-1 w-full rounded border px-3 py-2"
                    required
                  />
                </label>
                <label className="block">
                  <span className="block text-sm font-medium text-gray-700">Estimated Cost</span>
                  <input
                    type="number"
                    min="0"
                    value={activityForm.estimatedCost}
                    onChange={(event) =>
                      setActivityForm((prev) => ({
                        ...prev,
                        estimatedCost: Number(event.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded border px-3 py-2"
                  />
                </label>
              </div>

              <label className="block">
                <span className="block text-sm font-medium text-gray-700">Title</span>
                <input
                  value={activityForm.title}
                  onChange={(event) =>
                    setActivityForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  className="mt-1 w-full rounded border px-3 py-2"
                  required
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium text-gray-700">Description</span>
                <textarea
                  value={activityForm.description}
                  onChange={(event) =>
                    setActivityForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                  className="mt-1 min-h-24 w-full rounded border px-3 py-2"
                  required
                />
              </label>

              <label className="block">
                <span className="block text-sm font-medium text-gray-700">Duration</span>
                <input
                  value={activityForm.duration}
                  onChange={(event) =>
                    setActivityForm((prev) => ({ ...prev, duration: event.target.value }))
                  }
                  className="mt-1 w-full rounded border px-3 py-2"
                  placeholder="2 hours"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingActivity(null)}
                className="rounded border px-4 py-2 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Save Activity
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
