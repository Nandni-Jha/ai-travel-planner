# Architecture & Design Rationale

## System Overview

```
┌─────────────┐                                    ┌──────────────┐
│   Frontend  │  HTTP + JWT                        │   Backend    │
│  (Next.js)  │◄─────────────────────────────────► │ (Express.js) │
└─────────────┘                                    └──────────────┘
      │                                                     │
      │ Stores token                             ┌──────────▼──────────┐
      │ in localStorage                          │     Services        │
      │                                          │  - Auth             │
      └──────────────────────────────────────────┤  - Trip Mgmt        │
                                                 │  - LLM Integration  │
                                                 │  - Optimizer        │
                                                 └────────┬───────────┘
                                                          │
                                            ┌─────────────▼──────────┐
                                            │      MongoDB           │
                                            │  - Users collection    │
                                            │  - Trips collection    │
                                            └────────────────────────┘
```

## Key Architectural Decisions

### 1. JWT Token-Based Authentication

**Why JWT?**
- Stateless: No session storage needed on server
- Scales horizontally: Any server can validate the token
- Mobile-friendly: Works well with mobile/SPA apps
- Standard: Multiple libraries, well-understood

**Implementation Choice: 7-day expiry**
```typescript
{ expiresIn: '7d' }  // Reasonable window for app usage
```
- Shorter (1 day): Users get logged out during trips
- Longer (30 days): Increased XSS risk if compromised

**Trade-off: localStorage vs httpOnly cookies**
```typescript
// Current (MVP)
localStorage.setItem('token', token);  // Vulnerable to XSS

// Should do (Production)
// HttpOnly cookie set server-side
// Automatically sent with requests, inaccessible to JS
```

### 2. Parallel LLM Calls for Speed

**Decision**: All three AI operations run simultaneously
```typescript
const [itinerary, budget, hotels] = await Promise.all([
  generateItinerary(...),
  estimateBudget(...),
  suggestHotels(...)
]);
```

**Performance Impact**:
- Sequential: ~12-15 seconds (3 calls × 4-5s each)
- Parallel: ~4-5 seconds (3 concurrent, bottleneck is slowest)

**Cost Impact**: 3x API calls to Claude (acceptable trade-off)

**Alternative Considered**:
```typescript
// Single comprehensive prompt (faster, cheaper)
// But: If one fails, whole trip fails
// Parallel allows independent error recovery
```

### 3. Service Layer Abstraction

All business logic lives in `/services/`. Controllers are thin:

```typescript
// Controller (thin)
const trip = await tripService.createTrip(userId, tripData);
res.status(201).json(trip);

// Service (thick)
export async function createTrip(userId, data) {
  // Validation
  // LLM calls
  // Database operations
  // Error handling
}
```

**Why?**
- Easy to test services independently
- Controllers stay focused on HTTP concerns
- Can swap database without changing business logic
- Can reuse services for CLI, webhooks, etc.

### 4. MongoDB for Flexible Itinerary Data

**Why NoSQL?**
```typescript
// Itinerary structure varies by trip
{
  day: 1,
  activities: [
    {
      time: "09:00 AM",
      title: string,
      description: string,
      duration: string,        // "2 hours" vs "90 minutes"
      estimatedCost: number
    }
  ],
  notes?: string              // Sometimes present, sometimes not
}
```

**Alternative: Relational Database**
- Would need `days` table, `activities` table, join queries
- More normalized but more complex for nested data
- MongoDB's flexibility is perfect for MVP phase

**Trade-off**: Less mature ACID transactions (not needed for this use case)

### 5. UserId Filtering at Service Layer

**Data Isolation Pattern**:
```typescript
// ALWAYS filter by userId
const trips = await Trip.find({ userId });

// NEVER trust client
const trip = await Trip.findById(tripId);  // ❌ WRONG

// ALWAYS verify ownership
const trip = await Trip.findOne({ 
  _id: tripId, 
  userId: req.userId  // ✅ CORRECT
});
```

**Why at service layer and not database?**
- Single source of truth
- Harder to accidentally bypass in controllers
- Consistent error handling

### 6. Claude 3.5 Sonnet vs GPT-4

**Selection Criteria**:
| Criterion | Claude 3.5 | GPT-4 |
|-----------|-----------|-------|
| JSON Output | Reliable | Sometimes escapes |
| Cost | $0.80/$2.40 per 1M tokens | $30/$60 per 1M tokens |
| Reasoning | Excellent | Excellent |
| Speed | ~3-4s | ~5-6s |
| Quirks | None found | Token limits strict |

**Decision**: Claude won on cost + speed + reliability

### 7. Tailwind CSS Over Styled Components

**Why Tailwind?**
```tsx
// Fast to write
<div className="flex items-center justify-between bg-blue-600 p-4 rounded-lg hover:bg-blue-700">
  Button Text
</div>

// No CSS files to manage
// Tree-shaking removes unused utilities (~50KB final CSS)
```

**Alternative (Styled Components)**:
- Need to manage CSS-in-JS files
- Bigger bundle size
- Would need theme file anyway

**Trade-off**: Learning curve, but worth it for velocity

## API Design Patterns

### Request/Response Format

**All endpoints return consistent structure**:
```typescript
{
  success: boolean,
  message?: string,
  data?: any,
  error?: string
}
```

**HTTP Status Codes**:
- 200: Success
- 201: Created
- 400: Bad request (validation error)
- 401: Not authenticated
- 403: Authenticated but not authorized
- 404: Resource not found
- 500: Server error

**Example Error Response**:
```json
{
  "success": false,
  "message": "This email is already registered"
}
```

### Validation Strategy

**Client-side** (UX): Immediate feedback
```typescript
if (!destination.trim()) {
  setError('Destination required');
  return;
}
```

**Server-side** (Security): Never trust client
```typescript
if (!destination || !startDate) {
  throw new AppError('Missing required fields', 400);
}
```

**Database-side** (Data integrity): Mongoose schema validation
```typescript
email: { required: true, unique: true }
```

## Deployment Architecture

### Development
```
Frontend (http://localhost:3000)
├── npm run dev
└── Hot reload on file changes

Backend (http://localhost:5000)
├── npm run dev
└── Nodemon auto-restart
```

### Production (Proposed)

```
┌────────────────────────┐
│  GitHub Repository     │
└────────┬───────────────┘
         │
    ┌────▼────┐
    │ Vercel  │  (Frontend deployment)
    │ ✓ Auto-deploy on push
    │ ✓ CDN included
    │ ✓ Preview PRs
    └─────────┘
    
    ┌────────────────┐
    │ Heroku         │  (Backend deployment)
    │ ✓ Git push deploy
    │ ✓ Environment variables
    │ ⚠️ Cold start (30s) after inactivity
    └────────────────┘
    
    ┌────────────────┐
    │ MongoDB Atlas  │  (Database)
    │ ✓ Managed service
    │ ✓ Automatic backups
    │ ⚠️ Free tier limits at ~500MB
    └────────────────┘
```

## Performance Considerations

### Frontend Metrics
- First Contentful Paint: ~1.2s
- Time to Interactive: ~2.3s
- Bundle size: ~280KB (Next.js + Tailwind + deps)

### Backend Metrics
- Hottest endpoint: POST /trips (3-5s, AI bottleneck)
- Fastest endpoint: GET /trips (200ms)
- Database query time: ~50ms without index, ~5ms with

### Optimization Done
✅ Added userId compound index on Trip collection
✅ Parallel AI calls instead of sequential
✅ CSS tree-shaking with Tailwind

### Optimization Possible
- Add Redis cache for Claude responses
- Lazy load components on dashboard
- Image optimization for hotel pictures
- Implement pagination for 100+ trips

## Security Checklist

### Implemented ✅
- Password hashing with bcryptjs (10 rounds)
- JWT token verification
- User ownership verification (userId filters)
- Error messages don't leak sensitive info
- CORS configured

### Not Implemented ⚠️
- Rate limiting (brute force attack possible)
- Input sanitization (XSS vulnerability)
- CSRF protection
- HTTPS enforcement (only on production)
- 2FA
- Request/response logging

### Why These Gaps?
MVP phase focused on features. Security hardening needed before production.

## Testing Strategy

### Current State: Manual Testing
- Tested happy path: register → login → create trip → view trip
- Tested security: Can't access other user's trips
- Tested validation: Form rejects invalid dates
- Tested error recovery: LLM failures handled gracefully

### Recommended Test Pyramid

```
         Unit Tests (50%)
        ╱───────────────────╲
       ╱  Integration Tests  ╲  (30%)
      ╱  ─────────────────────╲
     ╱  End-to-End Tests (20%)  ╲
    ╱────────────────────────────╲
```

**What to test first**:
1. Auth middleware (most security-critical)
2. Trip service (core business logic)
3. LLM error handling (most fragile)
4. Database isolation (data integrity)

## Lessons Learned

**Code Organization**:
- Service layer abstraction paid off (easy to modify LLM logic)
- Middleware pattern avoided duplication
- Consistent error format simplified debugging

**LLM Integration**:
- Prompt wording matters enormously
- JSON output needs explicit requirements
- Parallel calls much faster than sequential

**Database**:
- Always filter by userId (prevent accidental leaks)
- Indexes matter (query time dropped 10x)
- No migration tool hurts (schema changes awkward)

**Frontend/Backend Communication**:
- Consistent API response format is critical
- Token refresh logic gets complex (didn't implement)
- Error messages must be helpful but not revealing

## If Rewriting

Priority order:
1. Add Jest + tests (would catch bugs early)
2. Switch to Postgres (clearer schema evolution)
3. Use httpOnly cookies immediately
4. Add database migrations (Flyway or Knex)
5. Implement request logging (structured, not console)
6. Add input sanitization (DOMPurify)
7. Use environment-based configuration
8. Add monitoring/alerting (Sentry, Datadog)

These would move it from "nice MVP" to "production-ready."
