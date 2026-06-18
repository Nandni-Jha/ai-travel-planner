.PHONY: help setup dev build docker-build docker-up docker-down deploy-heroku deploy-vercel

# AI Travel Planner - Makefile
# Usage: make <command>

help:
	@echo "AI Travel Planner - Available Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make setup              - Install dependencies and setup environment"
	@echo ""
	@echo "Development:"
	@echo "  make dev                - Start frontend and backend (concurrent)"
	@echo "  make dev-backend        - Start backend only"
	@echo "  make dev-frontend       - Start frontend only"
	@echo ""
	@echo "Production:"
	@echo "  make build              - Build both frontend and backend"
	@echo "  make build-backend      - Build backend only"
	@echo "  make build-frontend     - Build frontend only"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build       - Build Docker images"
	@echo "  make docker-up          - Start Docker containers"
	@echo "  make docker-down        - Stop Docker containers"
	@echo "  make docker-logs        - View Docker logs"
	@echo ""
	@echo "Deployment:"
	@echo "  make deploy-heroku      - Deploy to Heroku"
	@echo "  make deploy-vercel      - Deploy to Vercel"
	@echo ""

setup:
	@echo "📦 Setting up AI Travel Planner..."
	npm install
	cd backend && npm install && cd ..
	cd frontend && npm install && cd ..
	node scripts/setup.js
	@echo "✅ Setup complete!"

dev:
	@echo "🚀 Starting development servers..."
	npm run dev

dev-backend:
	@echo "🚀 Starting backend..."
	cd backend && npm run dev

dev-frontend:
	@echo "🚀 Starting frontend..."
	cd frontend && npm run dev

build:
	@echo "🔨 Building for production..."
	npm run build
	@echo "✅ Build complete!"

build-backend:
	@echo "🔨 Building backend..."
	cd backend && npm run build
	@echo "✅ Backend build complete!"

build-frontend:
	@echo "🔨 Building frontend..."
	cd frontend && npm run build
	@echo "✅ Frontend build complete!"

docker-build:
	@echo "🐳 Building Docker images..."
	docker-compose build
	@echo "✅ Docker build complete!"

docker-up:
	@echo "🐳 Starting Docker containers..."
	docker-compose up -d
	@echo "✅ Containers running!"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend:  http://localhost:5000"

docker-down:
	@echo "🐳 Stopping Docker containers..."
	docker-compose down
	@echo "✅ Containers stopped!"

docker-logs:
	@echo "🐳 Showing Docker logs..."
	docker-compose logs -f

deploy-heroku:
	@echo "🚀 Deploying to Heroku..."
	@echo "Make sure you have:"
	@echo "  - Heroku CLI installed"
	@echo "  - Logged in to Heroku"
	@echo "  - Created Heroku apps"
	@echo ""
	git push heroku main
	@echo "✅ Deployment started! Check Heroku dashboard"

deploy-vercel:
	@echo "🚀 Deploying to Vercel..."
	@echo "Make sure you have:"
	@echo "  - Vercel CLI installed"
	@echo "  - Linked to Vercel project"
	@echo ""
	cd frontend && vercel --prod

clean:
	@echo "🧹 Cleaning up..."
	rm -rf backend/dist backend/node_modules
	rm -rf frontend/.next frontend/node_modules
	rm -rf node_modules
	@echo "✅ Cleanup complete!"

.DEFAULT_GOAL := help
