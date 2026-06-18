import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to inject JWT token
// This ensures every API call has authentication without repeating code
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Response interceptor for 401 handling
// If token is expired, clear auth state to force re-login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // TODO: Could emit event here to redirect to login page
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

export const tripAPI = {
  createTrip: (data: {
    destination: string;
    startDate: string;
    endDate: string;
    budgetType: string;
    interests: string[];
  }) => api.post('/trips', data),
  getTrips: () => api.get('/trips'),
  getTripById: (tripId: string) => api.get(`/trips/${tripId}`),
  updateItinerary: (tripId: string, data: { day: number; instructions: string }) =>
    api.patch(`/trips/${tripId}/itinerary`, data),
  updateActivity: (
    tripId: string,
    data: {
      day: number;
      activityIndex: number;
      activity: Record<string, unknown>;
    }
  ) => api.patch(`/trips/${tripId}/activity`, data),
  addActivity: (
    tripId: string,
    data: {
      day: number;
      activity: {
        time: string;
        title: string;
        description: string;
        duration?: string;
        estimatedCost?: number;
      };
    }
  ) => api.post(`/trips/${tripId}/activity`, data),
  removeActivity: (tripId: string, data: { day: number; activityIndex: number }) =>
    api.delete(`/trips/${tripId}/activity`, { data }),
  deleteTrip: (tripId: string) => api.delete(`/trips/${tripId}`),
  optimizeTrip: (tripId: string) => api.get(`/optimizer/${tripId}/optimize`),
};
