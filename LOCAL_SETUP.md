# Local Setup Guide

Complete instructions for setting up the AI Travel Planner on your local machine.

## Prerequisites

- **Node.js**: Version 18 or higher
  - Download: https://nodejs.org/
  - Verify: `node --version`

- **Git**: For version control
  - Download: https://git-scm.com/
  - Verify: `git --version`

- **MongoDB**: Local or Atlas
  - Local: https://www.mongodb.com/try/download/community
  - Or: Create free Atlas account at https://www.mongodb.com/cloud/atlas

- **Code Editor**: VS Code recommended
  - Download: https://code.visualstudio.com/

- **API Keys**:
  - Anthropic Claude API key: https://console.anthropic.com/

## Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/ai-travel-planner.git
cd ai-travel-planner
```

## Step 2: Backend Setup

### Install Dependencies
```bash
cd backend
npm install
```

### Create Environment File
```bash
cp .env.example .env
```

### Configure Backend `.env`

Edit `backend/.env` with your settings:

```
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/ai-travel-planner
# OR for Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-travel-planner

# JWT Configuration
JWT_SECRET=your-super-secret-key-at-least-32-characters-long
JWT_EXPIRE=7d

# Environment
NODE_ENV=development
PORT=5000

# Claude API
OPENAI_API_KEY=sk-your-claude-api-key-here

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Generate Secure JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Start Backend Development Server
```bash
npm run dev
```

Expected output:
```
[INFO] 2026-06-17T... - Server is running on port 5000
[INFO] 2026-06-17T... - MongoDB connected successfully
```

### Test Backend
Open a new terminal and test:
```bash
curl http://localhost:5000/api/health
# Response: {"status":"Server is running"}
```

## Step 3: Frontend Setup

### Open New Terminal in Project Root
```bash
cd frontend
npm install
```

### Create Environment File
```bash
cp .env.local.example .env.local
```

### Configure Frontend `.env.local`

Edit `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Start Frontend Development Server
```bash
npm run dev
```

Expected output:
```
  ▲ Next.js 14.0.0
  - Local:        http://localhost:3000
```

## Step 4: Test the Application

### Open in Browser
Navigate to: http://localhost:3000

### Test User Registration
1. Click "Create Account"
2. Fill in:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
3. Click "Sign Up"

### Test User Login
1. Click "Sign In"
2. Email: test@example.com
3. Password: password123
4. Click "Sign In"

### Test Trip Creation
1. Go to Dashboard
2. Click "Create Your First Trip"
3. Fill in:
   - Destination: Tokyo, Japan
   - Start Date: Select future date
   - End Date: 5 days later
   - Budget Type: Medium
   - Interests: Check Food, Culture, Adventure
4. Click "Create Trip"

### Verify AI Generation
- Wait for itinerary generation (30-45 seconds)
- Check that activities appear for each day
- Verify budget breakdown displays
- Check hotel suggestions appear

## MongoDB Local Setup (Optional)

If using local MongoDB instead of Atlas:

### Install MongoDB Community Edition
- Windows: https://docs.mongodb.com/manual/tutorial/install-mongodb-on-windows/
- Mac: https://docs.mongodb.com/manual/tutorial/install-mongodb-on-macos/
- Linux: https://docs.mongodb.com/manual/tutorial/install-mongodb-on-ubuntu/

### Start MongoDB
```bash
# Windows
mongod

# Mac with Homebrew
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Verify MongoDB
```bash
mongosh
# If connected, you'll see the MongoDB shell prompt
> exit
```

## Debugging & Troubleshooting

### Backend Won't Start

**Error: "MONGODB_URI is not defined"**
- Check `.env` file exists in backend directory
- Ensure MONGODB_URI variable is set
- Verify MongoDB is running (for local)

**Error: "Port 5000 is already in use"**
```bash
# Find process using port 5000
lsof -i :5000
# Kill the process
kill -9 <PID>
# Or use different port: PORT=5001 npm run dev
```

**Error: "Cannot find module 'typescript'"**
```bash
npm install -D typescript
npm run build
```

### Frontend Won't Start

**Error: "Cannot find Next.js"**
```bash
cd frontend
npm install next
npm run dev
```

**Error: "NEXT_PUBLIC_API_URL is not configured"**
- Check `.env.local` file exists in frontend directory
- Ensure correct API URL (http://localhost:5000/api)

**Blank page loading**
- Check browser console for errors (F12)
- Ensure backend is running (test with curl)
- Clear browser cache and reload

### API Calls Failing

**CORS Error**
- Verify FRONTEND_URL in backend .env is correct
- Should be http://localhost:3000 for local development

**401 Unauthorized**
- Token not being sent in requests
- Check localStorage has token after login
- Verify Authorization header includes "Bearer " prefix

**500 Internal Server Error**
- Check backend console for error messages
- Verify all environment variables are set
- Test with curl to isolate frontend vs backend issue

## Development Tools

### VS Code Extensions (Recommended)
- ES7+ React/Redux/React-Native snippets
- Tailwind CSS IntelliSense
- MongoDB for VS Code
- REST Client (for testing API)

### Testing API Endpoints

#### Using cURL
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Using REST Client Extension
1. Create `api.rest` file in project root
2. Add test requests
3. Click "Send Request" above each endpoint

### Database Inspection

#### MongoDB Compass (GUI)
- Download: https://www.mongodb.com/products/compass
- Connect to: mongodb://localhost:27017
- Browse collections and documents

#### mongosh (CLI)
```bash
mongosh
> use ai-travel-planner
> db.users.find()
> db.trips.find()
> db.trips.countDocuments()
```

## Performance Tips

1. **Frontend**
   - Use React DevTools browser extension
   - Profile with Chrome DevTools Performance tab
   - Enable Vercel Analytics in production

2. **Backend**
   - Use logger.debug() for debugging in development
   - Monitor MongoDB queries with compass
   - Use -
 profiling in production

3. **API**
   - Use `npx ts-node-dev` for better hot reload
   - Add request logging middleware
   - Monitor response times

## Next Steps

1. Complete deployment guide: See [DEPLOYMENT.md](./DEPLOYMENT.md)
2. Read API documentation: See [README.md](./README.md)
3. Configure production security
4. Add automated tests
5. Set up monitoring and logging

## Common Commands Reference

```bash
# Backend
cd backend
npm install              # Install dependencies
npm run dev             # Start dev server
npm run build           # Build for production
npm run lint            # Run linter

# Frontend
cd frontend
npm install              # Install dependencies
npm run dev             # Start dev server
npm run build           # Build for production
npm run lint            # Run linter

# Database
mongosh                 # Start MongoDB shell
db.dropDatabase()       # Reset database
```

---

**Setup Status**: ✅ Ready for Development
**Last Updated**: 2026-06-17
