'use client';

export default function Navigation() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/auth/login';
  };

  return (
    <nav className="bg-blue-600 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="text-2xl font-bold">✈️ AI Travel Planner</div>
        <div className="space-x-4">
          <a href="/dashboard" className="hover:text-blue-200">
            Dashboard
          </a>
          <a href="/create-trip" className="hover:text-blue-200">
            New Trip
          </a>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
