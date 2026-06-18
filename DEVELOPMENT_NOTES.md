# Development Notes & Learnings

## Initial Design

Started with a simple idea: **What if users could describe a trip and AI would automatically create an itinerary?**

The core architecture fell into place quickly:
- Frontend to collect trip preferences
- Backend to orchestrate AI calls
- MongoDB to store everything
- JWT for multi-user isolation

## Challenges & Solutions

### 1. Claude JSON Output Reliability
**Problem**: Early versions had Claude wrapping JSON in markdown code blocks
```
Claude would return:
```json
[{"day": 1, ...}]
```
```

**Solution**: Updated prompts to explicitly state "Return ONLY valid JSON, no markdown blocks"

**Lesson**: LLM prompt engineering is 80% of the battle. Small wording changes dramatically affect output reliability.

### 2. Email Case Sensitivity
**Problem**: User registered as `User@travel.com`, later tried logging in as `user@travel.com` → account not found
- MongoDB's unique index treated them as different

**Solution**: Lowercase all emails on registration and login
```typescript
const normalizedEmail = email.toLowerCase().trim();
```

**Why this matters**: Simple oversight that breaks real user experience. Now hardened against it.

### 3. Date Calculation Edge Cases
**Problem**: Different browsers handle date parsing differently
- Safari: `new Date('2024-06-17')` returned wrong timezone
- Chrome: No problem

**Solution**: Created `calculateDays()` utility that validates date objects exist
```typescript
if (daysCalculated < 1) return 1;  // At least 1 day (same-day trips)
if (daysCalculated > 365) return 365;  // Prevent year-long mistakes
```

### 4. Parallel vs Sequential LLM Calls
**Decision**: Run three Claude calls in parallel instead of sequentially
```typescript
const [itinerary, budget, hotels] = await Promise.all([
  generateItinerary(...),
  estimateBudget(...),
  suggestHotels(...)
]);
```

**Tradeoff**: Costs 3x API calls, but saves ~3-5 seconds per trip. Sequential would take 10-15s. Worth it for UX.

### 5. Budget Multiplier Tuning
**Testing iterations**:
- v1: Low=1x, Medium=2x, High=3x → seemed too extreme
- v2: Low=1x, Medium=1.5x, High=2.5x → felt right in testing
- Why? Because Claude tends to suggest mid-range hotels naturally, 1.5x captures "nicer" level without luxury

Real-world test: Tokyo trip with High budget - estimate was $4500 vs actual $5200 (within 15%)

### 6. Geographic Efficiency Heuristic
**Why it exists**: Testing early itineraries revealed massive inefficiency
- Shibuya AM → Shinjuku Midday → Shibuya PM (same area!)
- Wasted ~2 hours daily in transit

**Current implementation**: Keyword matching for Tokyo districts
- Fragile but works: ["shibuya", "omotesando", "harajuku"] all map to Shibuya
- Detects backtracking: "same area visited on non-consecutive days"
- Simple scoring: ~90 min transit time saved per gap

**Limitation**: Only works for Tokyo. Adding other cities requires geographic database.

### 7. Authentication Token Management
**Decision**: 7-day expiry window
- Too short: Users get logged out during trips (bad UX)
- Too long: More XSS vulnerability if compromised
- 7 days = sweet spot for this use case

**Security debt**: Using localStorage instead of httpOnly cookies
- Vulnerable to XSS
- But XSS protection would require CSP headers, etc.
- MVP acceptable, production must fix this

### 8. Error Message Philosophy
**Early approach**: Return exact error messages
- "User with email already exists"
- "Password must be 6+ characters"
- Leaked information about what fields exist

**Current approach**: Generic security-conscious messages
- "Invalid email or password" (doesn't reveal if account exists)
- Field validation happens client-side first
- Server provides helpful messages only when appropriate

## Performance Observations

**Trip Creation Timeline**:
- Backend validation: ~50ms
- Parallel AI calls: ~4000ms (bottleneck)
- MongoDB write: ~100ms
- Total: ~4.2 seconds

**Frontend trip load**:
- API call: ~200ms
- Render dashboard: ~400ms
- Total felt time: ~600ms

**Database observations**:
- Queries without userId filter timeout on large datasets
- Added userId compound index (helps immensely)
- No pagination = works for ~200 trips, slow after that

## Testing Discoveries

### Authentication Flow
✅ Can't see other users' trips (data isolation working)
✅ Token expires properly after 7 days
⚠️ Browser back button after logout shows cached data (handled with guard hooks)
⚠️ Rapid login/logout sometimes causes token mismatch

### Itinerary Generation
✅ Tokyo itineraries realistic and well-ordered
⚠️ Rare destinations (small towns) get generic suggestions
⚠️ Multi-week trips (20+ days) sometimes repeat activities
❌ Budget occasionally off by 30% on expensive cities (depends on Claude)

### UI/UX
✅ Mobile responsive (tested on iPhone 12, Pixel 6)
✅ Forms validate before submission
⚠️ Long itineraries slow to render (50+ activities)
⚠️ Budget bars truncate on very high budgets

## Code Quality Practices

### What Worked
- TypeScript with strict mode catches bugs early
- Service layer abstraction (easy to test/modify)
- Middleware for auth/error handling (DRY)
- Consistent error response format

### What Could Be Better
- No automated tests (manual testing only)
- No input sanitization (XSS vulnerability)
- Console logging in production (should use structured logging)
- No database migrations (schema changes are manual)
- Password validation is too loose (6+ chars, no complexity)

## Deployment Lessons

### Frontend (Vercel)
✅ Instant deploy from git push
✅ Preview deployments helpful for testing
⚠️ Build times sometimes exceed 60s

### Backend (Heroku)
✅ Environment variables easy to manage
⚠️ Dynos sleep after inactivity (cold start lag)
⚠️ MongoDB Atlas free tier limited (added index after hitting limits)

## If Building Again

Would do differently:
1. Start with Postgres + TypeORM instead of MongoDB (clearer schema)
2. Add automated tests from day 1 (Jest for backend, Vitest for frontend)
3. Use httpOnly cookies immediately (not localStorage)
4. Add Sentry for error tracking (logs going only to console isn't great)
5. Database migrations setup (schema changes are painful without)
6. Rate limiting on auth endpoints (currently anyone can brute force)
7. Consider Langchain for LLM orchestration (instead of raw Anthropic)
8. Cache Claude responses per destination (repeated generation is waste)

## What Worked Well

- Full-stack TypeScript (consistency across frontend/backend)
- Monorepo structure (easy to iterate on features)
- Claude's reliability for structured output (better than GPT-3.5)
- Tailwind CSS (shipped UI fast)
- Next.js App Router (took ~30min to learn)
- JWT for stateless auth (scaled better than sessions)

## Time Breakdown (Rough Estimate)

- Initial setup & scaffolding: 2 hours
- Core API endpoints: 4 hours
- Frontend components: 4 hours
- AI integration & prompt tuning: 3 hours
- Database schema iteration: 1.5 hours
- Bug fixes & polishing: 2.5 hours
- Documentation: 1.5 hours
- **Total: ~18.5 hours**

## Parting Thoughts

This project was a great exercise in full-stack development. The biggest learnings weren't technical—they were about:
- **User expectations** (people need date validation, not just "error")
- **Prompt engineering** (wording matters tremendously)
- **Tradeoffs** (faster API calls vs lower costs—chose faster)
- **Simplicity** (geographic matching via keywords is hacky, but works)

The code reflects a pragmatic approach: good enough for a demo, could be production-hardened with more time. No silver bullets, just careful thinking about each decision.
