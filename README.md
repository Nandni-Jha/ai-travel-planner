# AI Travel Planner

A full-stack, multi-user travel planning application that generates day-by-day itineraries, budget estimates, and hotel suggestions with an LLM agent. Users can register, log in, create trips, edit activities, regenerate individual days, and view optimization suggestions for each trip.

## Tech Stack

- Frontend: Next.js 14, React, TypeScript, Tailwind CSS, Axios
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose
- Authentication: JWT, bcryptjs
- AI: OpenAI chat completions, configurable with `OPENAI_MODEL`
- Deployment target: frontend on Vercel, backend on Render/Railway/Fly.io, MongoDB Atlas

This stack matches the assessment preference and keeps the application easy to deploy as two independently reachable services.

## Features

- User registration and login
- Protected dashboard with only the signed-in user's trips
- Trip input form for destination, dates, budget tier, and interests
- AI-generated itinerary with daily activities, times, durations, and estimated costs
- AI budget estimate broken down by flights, accommodation, food, activities, transport, shopping, and other costs
- AI hotel suggestions based on destination and budget
- Editable itinerary: add, edit, remove activities, and regenerate a specific day with instructions
- Custom feature: Smart Itinerary Optimizer

## Custom Feature: Smart Itinerary Optimizer

The optimizer analyzes a saved trip and returns an optimization score plus suggestions for timing, route efficiency, budget balance, and experience quality.

Why it exists: generated itineraries can be technically valid but still awkward in real life. A traveler may have too many activities in one day, expensive categories that dominate the budget, or activities that do not strongly match their stated interests. The optimizer gives practical next steps without forcing the user to regenerate the whole trip.

## Local Setup

Prerequisites:

- Node.js 20+
- MongoDB Atlas database or local MongoDB
- OpenAI API key for live AI generation

Install dependencies:

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

Backend environment:

```bash
cd backend
cp .env.example .env
```

Set:

```bash
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=use_a_long_random_secret
JWT_EXPIRE=7d
PORT=5000
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
FRONTEND_URL=http://localhost:3000
```

Frontend environment:

```bash
cd frontend
cp .env.local.example .env.local
```

Set:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Run locally:

```bash
npm run dev
```

Frontend: `http://localhost:3000`
Backend health check: `http://localhost:5000/api/health`

## Build Verification

```bash
cd backend && npm run build
cd ../frontend && npm run build
```

Both builds should pass before deployment.

## Architecture

The backend follows a controller/service/model structure:

- Controllers validate request shape and return HTTP responses.
- Services contain auth, trip, AI, and optimization business logic.
- Mongoose models define users and trips.
- Auth middleware verifies JWTs and attaches `userId` to protected requests.

The frontend uses the Next.js App Router:

- `auth/login` and `auth/register` handle authentication.
- `dashboard` lists only the current user's trips.
- `create-trip` collects travel preferences.
- `trip-details/[tripId]` displays itinerary, budget, hotels, optimizer suggestions, and edit controls.

## Authentication and Authorization

Passwords are hashed with bcrypt before storage. Login returns a JWT containing the user's id and email. Protected API calls send the token in the `Authorization: Bearer <token>` header.

Data isolation is enforced in the trip service layer. Every trip read, update, regenerate, edit, and delete query includes both `_id` and `userId`, so a user cannot access another user's trip even if they know the trip id.

## AI Agent Design

Trip creation runs three AI tasks:

- Generate itinerary
- Estimate budget
- Suggest hotels

The AI service requests JSON-shaped responses and parses them into typed objects. If `OPENAI_API_KEY` is missing or the provider fails, deterministic fallback data is generated so the application remains demoable. This is useful for local walkthroughs, but production deployments should configure a real key.

## API Endpoints

```text
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/profile

POST   /api/trips
GET    /api/trips
GET    /api/trips/:tripId
PATCH  /api/trips/:tripId/itinerary
POST   /api/trips/:tripId/activity
PATCH  /api/trips/:tripId/activity
DELETE /api/trips/:tripId/activity
DELETE /api/trips/:tripId

GET    /api/optimizer/:tripId/optimize
GET    /api/health
```

## Deployment

Recommended deployment:

1. Create a MongoDB Atlas cluster.
2. Deploy `backend/` to Render, Railway, or Fly.io.
3. Add backend environment variables securely in the provider dashboard.
4. Deploy `frontend/` to Vercel.
5. Set `NEXT_PUBLIC_API_URL` to the deployed backend API URL.
6. Set backend `FRONTEND_URL` to the deployed frontend URL.

Never commit `.env` files with real secrets.

## Design Decisions and Trade-offs

- JWTs keep the backend stateless and simple to deploy.
- MongoDB is a good fit for nested itinerary documents.
- AI calls are separated by purpose, which improves service clarity and future caching options.
- The app uses localStorage for the JWT for assessment simplicity. A production version should use secure httpOnly cookies.
- The AI fallback keeps demos resilient, but real deployment should use an OpenAI key.
- There are no automated tests yet; the most important future tests are authorization isolation, trip editing, and AI response normalization.

## Known Limitations

- No rate limiting on auth or trip generation endpoints.
- No payment-aware or real-time travel pricing API integration.
- Hotel suggestions are AI-generated recommendations, not live availability.
- No pagination for very large trip histories.
- npm audit currently reports frontend dependency vulnerabilities inherited from the installed dependency tree; review before production hardening.

## Walkthrough Video Checklist

Cover these in a 3-4 minute video:

- Register and log in
- Create a trip from the form
- Show generated itinerary, budget, and hotels
- Add, remove, edit, and regenerate an itinerary day
- Show the Smart Itinerary Optimizer
- Explain JWT authorization and user-specific trip filtering
- Mention deployment URLs and environment variables
