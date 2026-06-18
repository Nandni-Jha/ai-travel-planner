'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navigation from '@/components/Navigation';
import { tripAPI } from '@/services/api';
import { useProtectedRoute } from '@/hooks/useAuth';

interface Trip {
  _id: string;
  destination: string;
  numberOfDays: number;
  budgetType: string;
  budgetEstimate: {
    totalEstimated: number;
  };
  createdAt: string;
}

export default function DashboardPage() {
  const { isLoading } = useProtectedRoute();
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      fetchTrips();
    }
  }, [isLoading]);

  const fetchTrips = async () => {
    try {
      const response = await tripAPI.getTrips();
      setTrips(response.data.data);
    } catch (error) {
      console.error('Failed to fetch trips', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    if (confirm('Are you sure you want to delete this trip?')) {
      try {
        await tripAPI.deleteTrip(tripId);
        setTrips(trips.filter((t) => t._id !== tripId));
      } catch (error) {
        console.error('Failed to delete trip', error);
      }
    }
  };

  if (isLoading || loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Trips</h1>
          <p className="text-gray-600">
            {trips.length} {trips.length === 1 ? 'trip' : 'trips'} planned
          </p>
        </div>

        {trips.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 mb-4">No trips created yet. Start planning your adventure!</p>
            <a
              href="/create-trip"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Your First Trip
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trips.map((trip) => (
              <div key={trip._id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <h3 className="text-xl font-bold mb-2">{trip.destination}</h3>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <p>📅 {trip.numberOfDays} days</p>
                  <p>💰 Budget: {trip.budgetType}</p>
                  <p>💵 Est. ${trip.budgetEstimate.totalEstimated}</p>
                  <p className="text-xs">
                    Created: {new Date(trip.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push(`/trip-details/${trip._id}`)}
                    className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDeleteTrip(trip._id)}
                    className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
