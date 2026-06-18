'use client';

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

interface ItineraryDisplayProps {
  itinerary: DayItinerary[];
  onRegenerateDay?: (day: number) => void;
  onEditActivity?: (day: number, activityIndex: number) => void;
  onRemoveActivity?: (day: number, activityIndex: number) => void;
  onAddActivity?: (day: number) => void;
  busyDay?: number | null;
}

export default function ItineraryDisplay({
  itinerary,
  onRegenerateDay,
  onEditActivity,
  onRemoveActivity,
  onAddActivity,
  busyDay,
}: ItineraryDisplayProps) {
  if (!itinerary || itinerary.length === 0) {
    return <div className="p-4 text-center text-gray-500">No itinerary available</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Your Itinerary</h2>
      {itinerary.map((day) => (
        <div key={day.day} className="border rounded-lg p-4 bg-white shadow">
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center mb-4">
            <h3 className="text-xl font-semibold">Day {day.day}</h3>
            <div className="flex flex-wrap gap-2">
              {onAddActivity && (
                <button
                  onClick={() => onAddActivity(day.day)}
                  className="text-sm bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700"
                >
                  Add Activity
                </button>
              )}
              {onRegenerateDay && (
                <button
                  onClick={() => onRegenerateDay(day.day)}
                  disabled={busyDay === day.day}
                  className="text-sm bg-amber-500 text-white px-3 py-2 rounded hover:bg-amber-600 disabled:bg-gray-400"
                >
                  {busyDay === day.day ? 'Regenerating...' : 'Regenerate'}
                </button>
              )}
            </div>
          </div>

          {day.notes && <p className="text-gray-600 mb-3">{day.notes}</p>}

          <div className="space-y-3">
            {day.activities.map((activity, idx) => (
              <div
                key={`${day.day}-${idx}-${activity.title}`}
                className="bg-gray-50 p-3 rounded border-l-4 border-blue-500 flex flex-col gap-3 sm:flex-row sm:justify-between"
              >
                <div>
                  <div className="font-semibold">{activity.time}</div>
                  <div className="text-lg font-medium">{activity.title}</div>
                  <div className="text-gray-600 text-sm">{activity.description}</div>
                  {activity.duration && (
                    <div className="text-xs text-gray-500">Duration: {activity.duration}</div>
                  )}
                  {activity.estimatedCost !== undefined && (
                    <div className="text-sm text-green-600">Est. ${activity.estimatedCost}</div>
                  )}
                </div>
                <div className="flex gap-3 text-sm">
                  {onEditActivity && (
                    <button
                      onClick={() => onEditActivity(day.day, idx)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </button>
                  )}
                  {onRemoveActivity && (
                    <button
                      onClick={() => onRemoveActivity(day.day, idx)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
