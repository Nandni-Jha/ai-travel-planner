'use client';

interface Hotel {
  name: string;
  category: string;
  pricePerNight: number;
  rating: number;
  description: string;
}

interface HotelSuggestionsProps {
  hotels: Hotel[];
}

export default function HotelSuggestions({ hotels }: HotelSuggestionsProps) {
  if (!hotels || hotels.length === 0) {
    return <div className="p-4 text-center text-gray-500">No hotels available</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-2xl font-bold mb-4">🏨 Recommended Hotels</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hotels.map((hotel) => (
          <div key={hotel.name} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-semibold text-lg flex-1">{hotel.name}</h4>
              <span className="text-yellow-500 font-bold">{hotel.rating}/5 ⭐</span>
            </div>

            <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm mb-3">
              {hotel.category}
            </span>

            <p className="text-gray-600 text-sm mb-3">{hotel.description}</p>

            <div className="bg-green-50 p-3 rounded-lg">
              <div className="text-center">
                <span className="text-gray-600 text-sm">Price Per Night</span>
                <div className="text-2xl font-bold text-green-600">${hotel.pricePerNight}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
