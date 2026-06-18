'use client';

import { useState } from 'react';
import { tripAPI } from '@/services/api';

interface TripFormProps {
  onSuccess?: () => void;
}

// Available interests - could move to config if this grows
const AVAILABLE_INTERESTS = [
  'Food',
  'Culture',
  'Adventure',
  'Shopping',
  'Beaches',
  'Hiking',
  'Museums',
  'Nightlife',
];

export default function TripForm({ onSuccess }: TripFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formState, setFormState] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    budgetType: 'Medium',
    interests: [] as string[],
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleInterestToggle = (interest: string) => {
    setFormState((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const validateForm = (): string | null => {
    if (!formState.destination.trim()) return 'Destination is required';
    if (!formState.startDate) return 'Start date is required';
    if (!formState.endDate) return 'End date is required';
    if (new Date(formState.startDate) >= new Date(formState.endDate)) {
      return 'End date must be after start date';
    }
    if (formState.interests.length === 0) return 'Select at least one interest';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side validation first
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      await tripAPI.createTrip(formState);
      
      // Reset form after successful creation
      setFormState({
        destination: '',
        startDate: '',
        endDate: '',
        budgetType: 'Medium',
        interests: [],
      });
      
      onSuccess?.();
    } catch (err: any) {
      // Show user-friendly error message
      const message = err.response?.data?.message || 'Failed to create trip. Please try again.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6">Plan Your Next Adventure</h2>

      {errorMessage && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded border border-red-300">
          {errorMessage}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label htmlFor="destination" className="block font-semibold mb-2">
            Where are you going?
          </label>
          <input
            type="text"
            id="destination"
            name="destination"
            value={formState.destination}
            onChange={handleInputChange}
            placeholder="e.g., Tokyo, Paris, New York"
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="startDate" className="block font-semibold mb-2">
              Departure
            </label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={formState.startDate}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="endDate" className="block font-semibold mb-2">
              Return
            </label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={formState.endDate}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="budgetType" className="block font-semibold mb-2">
            Budget Level
          </label>
          <select
            id="budgetType"
            name="budgetType"
            value={formState.budgetType}
            onChange={handleInputChange}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Low">Budget-Friendly (lower costs)</option>
            <option value="Medium">Moderate (balanced)</option>
            <option value="High">Luxury (premium experience)</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold mb-3">What interests you?</label>
          <div className="grid grid-cols-2 gap-3">
            {AVAILABLE_INTERESTS.map((interest) => (
              <label key={interest} className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.interests.includes(interest)}
                  onChange={() => handleInterestToggle(interest)}
                  className="mr-2 w-4 h-4"
                />
                <span>{interest}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {isSubmitting ? 'Creating your itinerary...' : 'Generate Itinerary'}
        </button>
      </div>
    </form>
  );
}
