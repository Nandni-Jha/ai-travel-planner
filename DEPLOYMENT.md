# Deployment Guide

This guide provides step-by-step instructions for deploying the AI Travel Planner to production.

## Architecture Overview

```
┌──────────────────────────────────────────────────┐
│         Internet Users                           │
└────────────────────┬─────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼───────┐        ┌───────▼───────┐
│  Frontend     │        │   Backend     │
│  (Vercel)     │◄──────►│  (Heroku)     │
│  Next.js      │        │  Express      │
└───────────────┘        └───────┬───────┘
                                 │
                        ┌────────▼────────┐
                        │  MongoDB Atlas  │
                        │  (Cloud DB)     │
                        └─────────────────┘

                        ┌─────────────────┐
                        │  Claude API     │
                        │  (Anthropic)    │
                        └─────────────────┘
```

## Prerequisites

- GitHub account with repository
- Vercel account (for frontend)
- Heroku account (for backend)
- MongoDB Atlas account (for database)
- Anthropic Claude API key

## Step 1: MongoDB Atlas Setup

### Create MongoDB Cluster
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Create a Cluster"
3. Choose "Free M0 Cluster"
4. Select your region
5. Wait for cluster to initialize

### Create Database User
1. Go to "Database Access"
2. Click "Add New Database User"
3. Create username and password
4. Select "Built-in Role: Read and write to any database"
5. Click "Add User"

### Whitelist IP Address
1. Go to "Network Access"
2. Click "Add IP Address"
3. Select "Allow Access from Anywhere" (or add specific IPs)
4. Click "Confirm"

### Get Connection String
1. Click "Connect" on your cluster
2. Select "Connect your application"
3. Copy the connection string
4. Replace `<username>` and `<password>` with your credentials
5. Replace `myFirstDatabase` with `ai-travel-planner`

Example:
```
mongodb+srv://username:password@cluster.mongodb.net/ai-travel-planner?retryWrites=true&w=majority
```

## Step 2: Prepare GitHub Repository

### Initialize Git Repository
```bash
cd AI_Travel_Planner
git init
git add .
git commit -m "Initial commit: AI Travel Planner full-stack app"
git branch -M main
```

### Create GitHub Repository
1. Go to [GitHub](https://github.com/new)
2. Repository name: `ai-travel-planner`
3. Description: "AI-powered travel itinerary planner"
4. Make it Public
5. Click "Create repository"

### Push to GitHub
```bash
git remote add origin https://github.com/yourusername/ai-travel-planner.git
git push -u origin main
```

## Step 3: Backend Deployment (Heroku)

### Create Heroku App
1. Go to [Heroku Dashboard](https://dashboard.heroku.com)
2. Click "New" → "Create new app"
3. App name: `ai-travel-planner-api`
4. Region: Choose closest to your users
5. Click "Create app"

### Connect GitHub Repository
1. In the Heroku app, go to "Deploy"
2. Select "GitHub" as deployment method
3. Click "Connect to GitHub"
4. Search for `ai-travel-planner`
5. Click "Connect"

### Configure Environment Variables
1. Go to "Settings"
2. Click "Reveal Config Vars"
3. Add the following:

```
MONGODB_URI      = mongodb+srv://username:password@cluster.mongodb.net/ai-travel-planner
JWT_SECRET       = your-super-secret-key-min-32-characters-random-string
JWT_EXPIRE       = 7d
NODE_ENV         = production
OPENAI_API_KEY   = sk-your-claude-api-key
FRONTEND_URL     = https://your-frontend-domain.com
```

**Important**: Generate a strong random JWT_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Enable Automatic Deployments
1. In "Deploy" tab, scroll to "Automatic deploys"
2. Select `main` branch
3. Click "Enable Automatic Deploys"

### Deploy
1. Scroll to "Manual deploy"
2. Click "Deploy Branch"
3. Wait for build to complete
4. Click "View" to test

### Verify Backend
```bash
curl https://ai-travel-planner-api.herokuapp.com/api/health
# Should return: {"status":"Server is running"}
```

## Step 4: Frontend Deployment (Vercel)

### Deploy to Vercel
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New..." → "Project"
3. Select "Import Git Repository"
4. Select your GitHub repository
5. Click "Import"

### Configure Project
1. Framework Preset: **Next.js**
2. Root Directory: **frontend**
3. Environment Variables:

```
NEXT_PUBLIC_API_URL = https://ai-travel-planner-api.herokuapp.com/api
```

### Deploy
1. Click "Deploy"
2. Wait for build to complete
3. Visit your frontend URL (provided by Vercel)

### Custom Domain (Optional)
1. In project settings, go to "Domains"
2. Add your custom domain
3. Follow DNS configuration steps

## Step 5: Verification Checklist

### Backend Testing
```bash
# Test health check
curl https://your-backend.herokuapp.com/api/health

# Test register endpoint
curl -X POST https://your-backend.herokuapp.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123"
  }'

# Test login endpoint
curl -X POST https://your-backend.herokuapp.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Frontend Testing
1. Navigate to your Vercel URL
2. Test registration with new account
3. Test login
4. Navigate to dashboard
5. Create a test trip
6. Verify itinerary displays correctly

## Step 6: Continuous Deployment

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy backend to Heroku
        run: |
          git push https://heroku:${{ secrets.HEROKU_API_KEY }}@git.heroku.com/ai-travel-planner-api.git HEAD:main

  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy frontend to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
        env:
          VERCEL_PROJECT_ID: your-project-id
          VERCEL_ORG_ID: your-org-id
```

## Step 7: Monitoring & Maintenance

### Heroku Logs
```bash
heroku logs --tail --app ai-travel-planner-api
```

### Error Tracking
- Set up Sentry for error monitoring:
  1. Create Sentry account
  2. Add Sentry SDK to backend and frontend
  3. Set SENTRY_DSN in environment variables

### Performance Monitoring
- Monitor MongoDB Atlas metrics
- Check Vercel analytics dashboard
- Review Heroku logs for performance issues

## Step 8: Production Security

### Update Security Settings

1. **Backend**
   ```bash
   # Enable HTTPS (automatic with Heroku/Vercel)
   # Rotate JWT_SECRET monthly
   # Add rate limiting:
   npm install express-rate-limit
   ```

2. **Frontend**
   ```bash
   # Migrate to httpOnly cookies
   # Add CSRF token validation
   # Enable Content Security Policy headers
   ```

3. **Database**
   - Enable MongoDB IP whitelist
   - Enable encryption at rest
   - Regular automated backups
   - Enable audit logging

4. **API**
   - Add request logging
   - Implement rate limiting
   - Add request validation middleware
   - Use helmet for security headers

## Troubleshooting

### Backend Deploy Issues

**Build fails with "Cannot find module"**
- Ensure all dependencies are in package.json
- Check Node version (18+ required)
- Clear build cache: `heroku builds:cache:purge`

**Database connection timeout**
- Verify MONGODB_URI is correct
- Check MongoDB whitelist includes Heroku IPs
- Test connection string locally first

### Frontend Deploy Issues

**API calls fail**
- Verify NEXT_PUBLIC_API_URL is correct
- Check CORS configuration on backend
- Verify backend is running: `curl https://api-url/api/health`

**Build fails with TypeScript errors**
- Run `npm run build` locally to debug
- Check all environment variables are set
- Ensure all imports are correct

## Scaling Considerations

### For More Users

1. **Database**
   - Upgrade MongoDB cluster to paid tier
   - Enable sharding for large collections
   - Add caching layer (Redis)

2. **Backend**
   - Increase Heroku dyno size
   - Use multiple dynos with load balancer
   - Implement request queuing

3. **Frontend**
   - Already globally distributed via Vercel CDN
   - Increase ISR (Incremental Static Regeneration) timeout

4. **API**
   - Implement API caching
   - Add database query optimization
   - Consider microservices architecture

## Rollback Procedure

### If Something Goes Wrong

**Heroku Backend**
```bash
# View recent releases
heroku releases --app ai-travel-planner-api

# Rollback to previous version
heroku releases:rollback v10 --app ai-travel-planner-api
```

**Vercel Frontend**
1. Go to Vercel Dashboard
2. Go to "Deployments"
3. Find previous stable deployment
4. Click "Promote to Production"

## Final Notes

- Keep dependencies updated regularly
- Monitor cloud service costs
- Set up alerts for errors and performance issues
- Document any custom configurations
- Backup important data regularly
- Test deployment changes in staging first

---

**Deployment Status**: ✅ Ready for Production
**Last Updated**: 2026-06-17
