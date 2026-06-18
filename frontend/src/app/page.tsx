export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-screen flex flex-col justify-center items-center text-white text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-4">✈️ AI Travel Planner</h1>
        <p className="text-xl md:text-2xl mb-8 text-blue-100">
          Generate perfect travel itineraries using artificial intelligence
        </p>
        <p className="text-lg text-blue-100 mb-8 max-w-2xl">
          Let our AI create personalized day-by-day itineraries, budget estimates, and hotel suggestions based on your preferences.
        </p>
        <div className="flex gap-4 flex-col sm:flex-row">
          <a
            href="/auth/login"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
          >
            Sign In
          </a>
          <a
            href="/auth/register"
            className="bg-blue-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-900 transition border-2 border-white"
          >
            Create Account
          </a>
        </div>
      </div>
    </div>
  );
}
