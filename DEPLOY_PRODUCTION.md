# Production Deployment Guide

This guide covers deploying the AI Travel Planner to production environments.

## Table of Contents
1. [Quick Start (Docker)](#quick-start-docker)
2. [Heroku Deployment](#heroku-deployment)
3. [Vercel (Frontend)](#vercel-frontend)
4. [Manual Deployment](#manual-deployment)
5. [Environment Setup](#environment-setup)
6. [Database Setup](#database-setup)

---

## Quick Start (Docker)

### Run Locally with Docker

```bash
# Setup environment
npm run setup

# Copy template (edit with your secrets)
cp backend/.env.production backend/.env

# Build and run
npm run docker:build
npm run docker:up

# Verify
npm run docker:logs

# Stop
npm run docker:down
```

**Access**:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000/api
- Database: mongodb://localhost:27017

---

## Heroku Deployment

### Backend on Heroku

#### 1. Create Heroku Account
- Go to [heroku.com](https://www.heroku.com)
- Create free or paid account
- Install Heroku CLI

#### 2. Create Application

```bash
# Login to Heroku
heroku login

# Create app (replace with your app name)
heroku create ai-travel-planner-api

# Add buildpack for Node.js
heroku buildpacks:set heroku/nodejs

# Set environment variables
heroku config:set JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
heroku config:set OPENAI_API_KEY=sk-ant-your-key-here
heroku config:set FRONTEND_URL=https://your-frontend.vercel.app
heroku config:set NODE_ENV=production
```

#### 3. Setup MongoDB

```bash
# Option A: MongoDB Atlas (Recommended)
# 1. Go to mongodb.com/cloud/atlas
# 2. Create account and cluster
# 3. Create user and copy connection string
# 4. Add your IP to IP Whitelist

heroku config:set MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ai-travel-planner

# Option B: Heroku MongoDB add-on (Legacy)
heroku addons:create mongolab:sandbox
```

#### 4. Deploy

```bash
# Push to Heroku
git push heroku main

# Or deploy specific branch
git push heroku develop:main

# View logs
heroku logs --tail

# Verify running
heroku open /api/health  # Will fail (expected)
```

#### 5. Verify Deployment

```bash
# Get app URL
heroku config:get FRONTEND_URL

# Test API
curl https://your-app.herokuapp.com/api/auth/profile
# Should return: {"success":false,"message":"Authentication required..."}
```

---

## Vercel (Frontend)

### Deploy Frontend

#### 1. Connect GitHub

1. Go to [vercel.com](https://vercel.com)
2. Sign in with GitHub
3. Import repository
4. Select `frontend` folder as root

#### 2. Configure Environment Variables

In Vercel dashboard:
- `NEXT_PUBLIC_API_URL` = `https://your-backend.herokuapp.com/api`

#### 3. Deploy

```bash
# Auto-deploy on push (default)
git push origin main

# Or deploy manually from Vercel dashboard
# Click "Deploy"
```

#### 4. Get URL

- Frontend URL: `https://your-project.vercel.app`
- Update Heroku: `heroku config:set FRONTEND_URL=https://your-project.vercel.app`

---

## Manual Deployment

### VPS Deployment (AWS EC2, DigitalOcean, etc)

#### 1. Setup Server

```bash
# SSH into server
ssh ubuntu@your-server-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (process manager)
sudo npm install -g pm2

# Install MongoDB
sudo apt install -y mongodb

# Start MongoDB
sudo systemctl start mongodb
```

#### 2. Deploy Application

```bash
# Clone repository
git clone https://github.com/your-username/ai-travel-planner.git
cd ai-travel-planner

# Install dependencies
npm install
cd backend && npm install
cd ../frontend && npm install

# Build
npm run build

# Create environment file
cp backend/.env.production backend/.env
# Edit .env with production secrets
```

#### 3. Start with PM2

```bash
# Start backend
cd backend
pm2 start dist/index.js --name "ai-travel-backend"

# Start frontend
cd ../frontend
pm2 start npm --name "ai-travel-frontend" -- start

# Save PM2 config
pm2 save

# Enable auto-start on reboot
pm2 startup
```

#### 4. Setup Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install -y nginx

# Create config
sudo tee /etc/nginx/sites-available/ai-travel-planner > /dev/null << EOF
upstream backend {
    server localhost:5000;
}

upstream frontend {
    server localhost:3000;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect HTTP to HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location /api {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }

    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/ai-travel-planner /etc/nginx/sites-enabled/

# Test config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

#### 5. Setup SSL (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com

# Update paths in nginx config above
```

---

## Environment Setup

### Required Variables

| Variable | Purpose | Example |
|----------|---------|---------|
| NODE_ENV | Environment | `production` |
| JWT_SECRET | Token signing | `abc123def456...` (32+ chars) |
| MONGODB_URI | Database | `mongodb+srv://user:pass@...` |
| OPENAI_API_KEY | Claude API | `sk-ant-...` |
| FRONTEND_URL | CORS origin | `https://yourdomain.com` |
| PORT | Server port | `5000` |

### Optional Variables

| Variable | Purpose | Default |
|----------|---------|---------|
| JWT_EXPIRE | Token expiry | `7d` |
| LOG_LEVEL | Log verbosity | `info` |
| SENTRY_DSN | Error tracking | `undefined` |
| NEXT_PUBLIC_API_URL | Frontend API URL | `http://localhost:5000/api` |

### Security

```bash
# Generate strong JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Never commit .env files
echo ".env" >> .gitignore
echo ".env.local" >> .gitignore
echo ".env.production" >> .gitignore
```

---

## Database Setup

### MongoDB Atlas (Cloud - Recommended)

1. **Create Account**: mongodb.com/cloud/atlas
2. **Create Cluster**:
   - Choose free tier
   - Select region (us-east-1 recommended)
3. **Create User**:
   - Go to Database Access
   - Create user with strong password
4. **Whitelist IP**:
   - Go to Network Access
   - Add 0.0.0.0/0 (allows all IPs)
5. **Get Connection String**:
   - Click Connect → Connect with application
   - Copy URI: `mongodb+srv://user:pass@cluster.mongodb.net/database`
6. **Set in Environment**:
   ```bash
   heroku config:set MONGODB_URI="mongodb+srv://..."
   ```

### Local MongoDB

```bash
# Install MongoDB
brew install mongodb-community  # macOS
sudo apt install mongodb        # Ubuntu

# Start service
mongosh

# Create database
use ai-travel-planner

# Create user
db.createUser({
  user: "traveler",
  pwd: "strong-password",
  roles: ["readWrite", "dbOwner"]
})

# Connection string
MONGODB_URI=mongodb://traveler:strong-password@localhost:27017/ai-travel-planner
```

---

## Monitoring & Maintenance

### Monitor Logs

```bash
# Heroku logs
heroku logs --tail

# Local PM2 logs
pm2 logs

# View specific service
pm2 logs ai-travel-backend
```

### Database Backup

```bash
# Backup MongoDB (local)
mongodump --uri="mongodb://localhost:27017/ai-travel-planner" --out ./backup

# Restore
mongorestore ./backup

# MongoDB Atlas has automatic backups
# Access via Dashboard → Backup
```

### Performance

```bash
# Check server load
top

# Check disk space
df -h

# Check MongoDB size
mongosh ai-travel-planner
db.stats()
```

---

## Troubleshooting

### Deployment Fails
```bash
# Check logs
heroku logs --tail
# or
pm2 logs

# Common issues:
# 1. Missing environment variable
# 2. Database connection failed
# 3. Build failed (see logs)
```

### API Not Responding
```bash
# Test backend
curl https://your-backend.com/api/auth/profile

# If fails:
# 1. Check backend logs
# 2. Verify MongoDB is running
# 3. Verify environment variables
```

### Frontend Blank Page
```bash
# Check browser console (F12)
# Verify NEXT_PUBLIC_API_URL is correct
# Check Network tab for API errors
```

---

## Next Steps

1. **Set up monitoring**: Sentry, Datadog
2. **Configure backups**: S3, automated database backups
3. **Setup CI/CD**: GitHub Actions (already configured)
4. **Get domain**: GoDaddy, Namecheap
5. **Enable HTTPS**: Let's Encrypt (free)
6. **Setup email**: SendGrid, Mailgun (for notifications)

---

## Quick Command Reference

```bash
# Development
npm run dev                 # Run both locally
npm run docker:up          # Run with Docker

# Production
npm run build              # Build for production
npm run backend:build      # Build backend only
npm run frontend:build     # Build frontend only

# Deployment
git push heroku main       # Deploy to Heroku
git push origin main       # Trigger Vercel deploy

# Monitoring
heroku logs --tail         # View Heroku logs
pm2 logs                   # View PM2 logs
npm run docker:logs        # View Docker logs
```
