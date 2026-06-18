# GitHub Copilot Instructions

This file contains custom instructions for GitHub Copilot to provide context-specific assistance in this workspace.

## Project Overview

**AI Travel Planner** is a full-stack web application for generating personalized travel itineraries using AI.

- **Frontend**: Next.js + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript + MongoDB
- **AI**: Claude API (Anthropic)
- **Auth**: JWT + bcryptjs

## Code Style & Conventions

### TypeScript Best Practices
- Use strict mode enabled
- Define interfaces for all data structures
- Avoid `any` types - use generics or unions
- Export types alongside implementations

### React/Next.js
- Use functional components with hooks
- Use 'use client' directive for client components
- Implement custom hooks for shared logic
- Prefer composition over inheritance

### Express.js Backend
- Use middleware for cross-cutting concerns
- Implement error handling with custom AppError class
- Use dependency injection pattern
- Validate input with express-validator

## File Organization

```
backend/src/
  ├── config/        - Database and external service config
  ├── controllers/   - Route handlers
  ├── models/        - Mongoose schemas and interfaces
  ├── middleware/    - Express middleware
  ├── routes/        - Route definitions
  ├── services/      - Business logic & AI integration
  └── utils/         - Helper functions

frontend/src/
  ├── app/          - Next.js pages (app directory)
  ├── components/   - Reusable React components
  ├── hooks/        - Custom React hooks
  └── services/     - API clients & external services
```

## Important Implementation Details

### Authentication Flow
- JWTs are issued on login and verified on protected routes
- Token stored in localStorage (frontend should migrate to httpOnly cookies for production)
- Authorization middleware checks user context before allowing data access

### Data Isolation
- Every Trip must be associated with a userId
- Queries always filter by userId to prevent cross-user access
- Never return other users' data in any response

### AI Integration
- Claude 3.5 Sonnet model used for itinerary, budget, and hotel suggestions
- Always require JSON output from LLM
- Include error handling for API failures
- Budget multipliers: Low (1x), Medium (1.5x), High (2.5x)

### Environment Variables
Backend `.env`:
```
MONGODB_URI
JWT_SECRET (min 32 chars)
JWT_EXPIRE
NODE_ENV
PORT
OPENAI_API_KEY (for Claude)
FRONTEND_URL
```

Frontend `.env.local`:
```
NEXT_PUBLIC_API_URL
```

## Development Workflow

1. **Backend changes**: Test with curl or Postman
2. **Frontend changes**: Test in dev mode with hot reload
3. **Database changes**: Update Mongoose models with migrations
4. **API changes**: Update both backend and frontend API client

## Common Tasks

### Adding New API Endpoint
1. Create controller in `backend/src/controllers/`
2. Define route in `backend/src/routes/`
3. Add API client method in `frontend/src/services/api.ts`
4. Create/update frontend component to use endpoint

### Modifying Database Schema
1. Update Mongoose model in `backend/src/models/`
2. Add migration if needed
3. Update API responses if structure changed

### Creating New Frontend Page
1. Create folder in `src/app/`
2. Add `page.tsx` with exports
3. Use `useProtectedRoute()` if authentication needed
4. Import Navigation component

## Performance Considerations

- Budget data is computed real-time (cache if needed)
- Hotel suggestions fetched on trip creation (could cache by destination)
- No pagination implemented for trip lists (add if users have 100+ trips)
- Frontend loads entire itinerary into memory (consider chunking for long trips)

## Security Checklist

- [ ] Change JWT_SECRET to strong random value
- [ ] Use HTTPS in production
- [ ] Migrate localStorage tokens to httpOnly cookies
- [ ] Add rate limiting to auth endpoints
- [ ] Implement CSRF protection
- [ ] Sanitize all user inputs
- [ ] Add request/response logging

## Deployment Considerations

- Backend: Node.js 18+ required
- Frontend: Requires Node.js for build process
- MongoDB: Atlas or self-hosted instance needed
- Claude API: Active account with API key

## Testing Strategy

No automated tests currently implemented. For production:
1. Add Jest for backend unit tests
2. Add Vitest for frontend component tests
3. Add Cypress for E2E tests
4. Aim for >80% code coverage

## Known Issues & Limitations

- No offline support
- Single MongoDB instance (no replica set)
- Rate limiting not implemented
- No backup strategy
- LocalStorage vulnerable to XSS

Refer to README.md for comprehensive documentation.
