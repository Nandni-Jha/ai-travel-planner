#!/usr/bin/env powershell

<#
.SYNOPSIS
AI Travel Planner - Setup Script (Windows)

.DESCRIPTION
Automated setup for Windows users:
- Checks Node.js, npm, Docker
- Creates environment files
- Installs dependencies
- Runs both frontend and backend

.EXAMPLE
.\scripts\setup.ps1
#>

param(
    [switch]$Docker,
    [switch]$Dev
)

$colors = @{
    Info    = 'Cyan'
    Success = 'Green'
    Warning = 'Yellow'
    Error   = 'Red'
}

function Write-Status {
    param($Message, $Color = 'Info')
    Write-Host $Message -ForegroundColor $colors[$Color]
}

function Test-Command {
    param($Command)
    $null = Get-Command $Command -ErrorAction SilentlyContinue
    return $?
}

function Generate-Secret {
    param($Length = 32)
    $random = New-Object -TypeName System.Random
    $bytes = New-Object -TypeName byte[] $Length
    $random.NextBytes($bytes)
    return [System.Convert]::ToBase64String($bytes) -replace '[^a-zA-Z0-9]'
}

Write-Status "`n🚀 AI Travel Planner - Windows Setup`n" Success

# Check prerequisites
Write-Status "📋 Checking prerequisites..." Info

if (-not (Test-Command npm)) {
    Write-Status "❌ Node.js not found. Download from https://nodejs.org/" Error
    exit 1
}
Write-Status "✅ Node.js and npm found" Success

if ($Docker) {
    if (-not (Test-Command docker)) {
        Write-Status "❌ Docker not found. Download from https://www.docker.com/products/docker-desktop" Error
        exit 1
    }
    Write-Status "✅ Docker found" Success
}

# Generate secrets
Write-Status "`n🔐 Generating secrets..." Info
$jwtSecret = Generate-Secret
Write-Status "✅ JWT_SECRET generated" Success

# Create environment files
Write-Status "`n📝 Creating environment files..." Info

$backendEnvContent = @"
NODE_ENV=development
PORT=5000
JWT_SECRET=$jwtSecret
JWT_EXPIRE=7d
MONGODB_URI=mongodb://localhost:27017/ai-travel-planner
OPENAI_API_KEY=sk-ant-
FRONTEND_URL=http://localhost:3000
"@

$frontendEnvContent = @"
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=AI Travel Planner
"@

if (-not (Test-Path "backend\.env")) {
    Set-Content -Path "backend\.env" -Value $backendEnvContent
    Write-Status "✅ Created backend/.env" Success
} else {
    Write-Status "⚠️  backend/.env already exists, skipping" Warning
}

if (-not (Test-Path "frontend\.env.local")) {
    Set-Content -Path "frontend\.env.local" -Value $frontendEnvContent
    Write-Status "✅ Created frontend/.env.local" Success
} else {
    Write-Status "⚠️  frontend/.env.local already exists, skipping" Warning
}

# Install dependencies
Write-Status "`n📦 Installing dependencies..." Info
Write-Status "This may take a few minutes..." Warning

npm install
cd backend
npm install
cd ../frontend
npm install
cd ..

Write-Status "✅ Dependencies installed" Success

# Setup complete
Write-Status "`n✨ Setup Complete!`n" Success

Write-Status "📋 Next Steps:`n" Info
Write-Status "1. Configure environment variables:" Warning
Write-Status "   • Backend:  Edit backend\.env" Info
Write-Status "   • Frontend: Edit frontend\.env.local`n" Info

Write-Status "2. Add your secrets:" Warning
Write-Status "   • Claude API key: https://console.anthropic.com/account/keys" Info
Write-Status "   • MongoDB: Use local or Atlas`n" Info

Write-Status "3. Start development servers:" Warning
if ($Docker) {
    Write-Status "   npm run docker:up`n" Info
} else {
    Write-Status "   npm run dev`n" Info
}

Write-Status "4. Open in browser:" Warning
Write-Status "   http://localhost:3000`n" Info

if ($Dev) {
    Write-Status "🚀 Starting development servers..." Info
    npm run dev
}
