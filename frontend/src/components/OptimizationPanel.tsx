'use client';

import { useState } from 'react';
import { tripAPI } from '@/services/api';

interface OptimizationSuggestion {
  type: string;
  title: string;
  description: string;
  recommendation: string;
  potentialSavings?: number;
  difficulty: string;
}

interface OptimizationPanelProps {
  tripId: string;
  onOptimize?: () => void;
}

export default function OptimizationPanel({ tripId, onOptimize }: OptimizationPanelProps) {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [score, setScore] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const handleOptimize = async () => {
    setLoading(true);
    try {
      const response = await tripAPI.optimizeTrip(tripId);
      setSuggestions(response.data.data.suggestions);
      setScore(response.data.data.optimizationScore);
      setExpanded(true);
      onOptimize?.();
    } catch (error) {
      console.error('Failed to optimize trip', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type: string): string => {
    switch (type) {
      case 'efficiency':
        return 'bg-blue-100 text-blue-800';
      case 'timing':
        return 'bg-purple-100 text-purple-800';
      case 'budget':
        return 'bg-green-100 text-green-800';
      case 'experience':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyIcon = (difficulty: string): string => {
    switch (difficulty) {
      case 'easy':
        return '🟢';
      case 'medium':
        return '🟡';
      case 'hard':
        return '🔴';
      default:
        return '⚪';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold">🧠 Smart Optimizer</h3>
        <button
          onClick={handleOptimize}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Analyzing...' : 'Get Suggestions'}
        </button>
      </div>

      {score !== null && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-gray-600 text-sm">Optimization Score</p>
              <div className="text-4xl font-bold text-blue-600">{score}/100</div>
            </div>
            <div className="flex-1">
              <div className="w-full bg-blue-200 rounded-full h-3">
                <div
                  className="bg-blue-600 h-3 rounded-full transition-all"
                  style={{ width: `${score}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {suggestions.length} {suggestions.length === 1 ? 'suggestion' : 'suggestions'} to improve your trip
              </p>
            </div>
          </div>
        </div>
      )}

      {expanded && suggestions.length > 0 && (
        <div className="space-y-3">
          {suggestions.map((suggestion, idx) => (
            <div
              key={idx}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3 mb-2">
                <span className={`px-3 py-1 rounded text-xs font-semibold ${getTypeColor(suggestion.type)}`}>
                  {suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1)}
                </span>
                <span className="text-lg">{getDifficultyIcon(suggestion.difficulty)}</span>
              </div>
              <h4 className="font-semibold text-lg mb-1">{suggestion.title}</h4>
              <p className="text-gray-600 text-sm mb-2">{suggestion.description}</p>
              <p className="text-blue-600 text-sm font-semibold mb-2">💡 {suggestion.recommendation}</p>
              {suggestion.potentialSavings && (
                <p className="text-green-600 text-sm font-semibold">
                  💰 Potential savings: ${suggestion.potentialSavings}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {expanded && suggestions.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-600">✅ Your itinerary is already well-optimized!</p>
        </div>
      )}
    </div>
  );
}
