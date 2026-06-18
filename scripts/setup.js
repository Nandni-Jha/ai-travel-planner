#!/usr/bin/env node

/**
 * AI Travel Planner - Automated Setup Script
 * 
 * This script:
 * 1. Generates random secrets (JWT_SECRET, etc)
 * 2. Checks for required tools (Node, npm, etc)
 * 3. Creates .env files with placeholders
 * 4. Installs dependencies
 * 5. Provides next steps
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const crypto = require('crypto');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function generateSecret(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

function checkCommand(command) {
  try {
    execSync(`${command} --version`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function createEnvFile(filePath, template) {
  if (fs.existsSync(filePath)) {
    log(`⚠️  ${filePath} already exists, skipping`, 'yellow');
    return;
  }

  fs.writeFileSync(filePath, template);
  log(`✅ Created ${filePath}`, 'green');
}

async function setup() {
  log('\n🚀 AI Travel Planner - Setup Script\n', 'blue');

  // Check prerequisites
  log('📋 Checking prerequisites...', 'blue');

  if (!checkCommand('node')) {
    log('❌ Node.js not found. Install from https://nodejs.org/', 'red');
    process.exit(1);
  }
  log('✅ Node.js found');

  if (!checkCommand('npm')) {
    log('❌ npm not found', 'red');
    process.exit(1);
  }
  log('✅ npm found');

  // Generate secrets
  log('\n🔐 Generating secrets...', 'blue');
  const jwtSecret = generateSecret(32);
  const dbName = 'ai-travel-planner';
  log(`✅ JWT_SECRET generated (${jwtSecret.substring(0, 10)}...)`, 'green');

  // Create backend .env
  log('\n📝 Creating environment files...', 'blue');
  const backendEnv = `# Backend Configuration
NODE_ENV=development
PORT=5000
JWT_SECRET=${jwtSecret}
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000

# MongoDB Configuration
# Option 1: MongoDB Atlas (Cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/${dbName}

# Option 2: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/${dbName}

# Claude API (Anthropic)
# Get key from: https://console.anthropic.com/account/keys
OPENAI_API_KEY=sk-ant-

# Application
APP_NAME=AI Travel Planner
APP_VERSION=1.0.0
`;

  createEnvFile(path.join(__dirname, '../backend/.env'), backendEnv);

  // Create frontend .env
  const frontendEnv = `# Frontend Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_NAME=AI Travel Planner
`;

  createEnvFile(path.join(__dirname, '../frontend/.env.local'), frontendEnv);

  // Install dependencies
  log('\n📦 Installing dependencies...', 'blue');
  log('This may take a few minutes...', 'yellow');

  try {
    // Install concurrently for root
    log('Installing root dependencies...', 'blue');
    execSync('npm install', { cwd: path.join(__dirname, '..'), stdio: 'inherit' });

    // Install backend
    log('\nInstalling backend dependencies...', 'blue');
    execSync('npm install', { cwd: path.join(__dirname, '../backend'), stdio: 'inherit' });

    // Install frontend
    log('\nInstalling frontend dependencies...', 'blue');
    execSync('npm install', { cwd: path.join(__dirname, '../frontend'), stdio: 'inherit' });

    log('✅ Dependencies installed', 'green');
  } catch (error) {
    log('❌ Failed to install dependencies', 'red');
    log(error.message);
    process.exit(1);
  }

  // Print next steps
  log('\n✨ Setup Complete!', 'green');
  log('\n📋 Next Steps:\n', 'blue');
  log('1. Configure environment variables:', 'yellow');
  log('   • Backend:  Edit backend/.env', 'blue');
  log('   • Frontend: Edit frontend/.env.local\n', 'blue');

  log('2. Add your secrets:', 'yellow');
  log('   • Claude API key: https://console.anthropic.com/account/keys', 'blue');
  log('   • MongoDB URI (if not local):', 'blue');
  log('     https://www.mongodb.com/cloud/atlas\n', 'blue');

  log('3. Start development servers:', 'yellow');
  log('   npm run dev\n', 'green');

  log('4. Open in browser:', 'yellow');
  log('   http://localhost:3000\n', 'green');

  log('📚 Documentation:', 'blue');
  log('   • Setup:          LOCAL_SETUP.md', 'blue');
  log('   • Quick Start:    README.md', 'blue');
  log('   • Troubleshooting: TROUBLESHOOTING.md\n', 'blue');
}

setup().catch(error => {
  log(`\n❌ Setup failed: ${error.message}`, 'red');
  process.exit(1);
});
