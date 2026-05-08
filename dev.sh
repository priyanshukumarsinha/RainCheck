#!/bin/bash

# RainCheck Development Server Startup Script
# Starts both backend and frontend in parallel

echo "🌧️  RainCheck - Starting Development Servers"
echo "==========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}⚠️  pnpm not found. Please install pnpm first:${NC}"
    echo "  npm install -g pnpm"
    exit 1
fi

# Install dependencies if needed
echo -e "${BLUE}📦 Checking dependencies...${NC}"
if [ ! -d "node_modules" ]; then
    echo "Installing root dependencies..."
    pnpm install
fi

if [ ! -d "apps/backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd apps/backend && pnpm install && cd ../..
fi

if [ ! -d "apps/frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd apps/frontend && pnpm install && cd ../..
fi

echo ""
echo -e "${GREEN}✅ Dependencies ready${NC}"
echo ""

# Create .env.local files if they don't exist
echo -e "${BLUE}🔧 Checking environment configuration...${NC}"

if [ ! -f "apps/backend/.env.local" ]; then
    echo "Creating apps/backend/.env.local"
    cat > apps/backend/.env.local << EOF
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
EOF
fi

if [ ! -f "apps/frontend/.env.local" ]; then
    echo "Creating apps/frontend/.env.local"
    cat > apps/frontend/.env.local << EOF
NEXT_PUBLIC_API_URL=http://localhost:4000
EOF
fi

echo -e "${GREEN}✅ Environment files ready${NC}"
echo ""

# Start servers
echo -e "${BLUE}🚀 Starting servers...${NC}"
echo ""

# Start backend in background
echo -e "${YELLOW}Starting Backend on http://localhost:4000${NC}"
cd apps/backend
pnpm run dev &
BACKEND_PID=$!

# Wait a bit for backend to start
sleep 2

# Start frontend
cd ../..
cd apps/frontend
echo -e "${YELLOW}Starting Frontend on http://localhost:3000${NC}"
pnpm run dev &
FRONTEND_PID=$!

# Print instructions
echo ""
echo -e "${GREEN}✅ Development servers started!${NC}"
echo ""
echo -e "${BLUE}📋 Services:${NC}"
echo "  Backend:  http://localhost:4000"
echo "  Frontend: http://localhost:3000"
echo ""
echo -e "${BLUE}📖 Documentation:${NC}"
echo "  README:    See Readme.md"
echo "  Testing:   See TESTING.md"
echo "  Config:    See .env.local.example"
echo ""
echo -e "${YELLOW}💡 Tip: Open http://localhost:3000 in your browser${NC}"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Keep servers running
wait
