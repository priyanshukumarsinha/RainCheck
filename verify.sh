#!/bin/bash

# RainCheck Integration Verification Script
# Checks all connections between frontend, backend, and state management

echo "🔍 RainCheck Integration Verification"
echo "======================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ERRORS=0

# Function to check file exists
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
        return 0
    else
        echo -e "${RED}✗${NC} $1 (MISSING)"
        ERRORS=$((ERRORS + 1))
        return 1
    fi
}

# Function to check directory exists
check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
        return 0
    else
        echo -e "${RED}✗${NC} $1/ (MISSING)"
        ERRORS=$((ERRORS + 1))
        return 1
    fi
}

# Function to check if file contains text
check_contains() {
    if grep -q "$2" "$1" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} $1 contains '$2'"
        return 0
    else
        echo -e "${RED}✗${NC} $1 missing '$2'"
        ERRORS=$((ERRORS + 1))
        return 1
    fi
}

echo -e "${BLUE}📁 Checking Project Structure${NC}"
echo ""

check_dir "apps/backend"
check_dir "apps/frontend"
check_dir "packages"

echo ""
echo -e "${BLUE}🔙 Checking Backend Files${NC}"
echo ""

check_file "apps/backend/package.json"
check_file "apps/backend/tsconfig.json"
check_file "apps/backend/src/index.ts"
check_file "apps/backend/src/routes/report.ts"
check_file "apps/backend/src/templates/reportTemplate.html"

echo ""
echo -e "${BLUE}🎨 Checking Frontend Files${NC}"
echo ""

check_file "apps/frontend/package.json"
check_file "apps/frontend/next.config.ts"
check_file "apps/frontend/src/app/page.tsx"
check_file "apps/frontend/src/app/analysis/page.tsx"
check_file "apps/frontend/src/app/planning/page.tsx"

echo ""
echo -e "${BLUE}📝 Checking Context & State Management${NC}"
echo ""

check_file "apps/frontend/src/app/analysis/context/FeasibilityContext.tsx"
check_file "apps/frontend/src/lib/analysisStateManager.ts"
check_file "apps/frontend/src/hooks/usePhaseNavigation.ts"

echo ""
echo -e "${BLUE}🎯 Checking Component Files${NC}"
echo ""

check_file "apps/frontend/src/components/Hero.tsx"
check_file "apps/frontend/src/components/CallToAction.tsx"
check_file "apps/frontend/src/app/analysis/components/ResultsSection.tsx"
check_file "apps/frontend/src/app/planning/components/PlanningLayout.tsx"
check_file "apps/frontend/src/app/planning/components/DownloadPlanPDF.tsx"

echo ""
echo -e "${BLUE}📋 Checking Service Files${NC}"
echo ""

check_file "apps/frontend/src/app/analysis/services/PdfReportGenerator.ts"
check_file "apps/frontend/src/app/planning/services/PlanningPdfGenerator.ts"

echo ""
echo -e "${BLUE}📚 Checking Documentation${NC}"
echo ""

check_file "Readme.md"
check_file "TESTING.md"
check_file ".env.local.example"

echo ""
echo -e "${BLUE}🔗 Checking Key Connections${NC}"
echo ""

# Check Hero links to analysis
check_contains "apps/frontend/src/components/Hero.tsx" "href=\"/analysis\""

# Check CallToAction links to analysis
check_contains "apps/frontend/src/components/CallToAction.tsx" "href=\"/analysis\""

# Check ResultsSection has planning link
check_contains "apps/frontend/src/app/analysis/components/ResultsSection.tsx" "href=\"/planning\""

# Check PdfReportGenerator uses correct API path
check_contains "apps/frontend/src/app/analysis/services/PdfReportGenerator.ts" "fetch(\`/api/report\`"

# Check next.config has rewrites
check_contains "apps/frontend/next.config.ts" "/api/:path*"

# Check backend uses cors
check_contains "apps/backend/src/index.ts" "app.use(cors())"

# Check state manager exists
check_contains "apps/frontend/src/lib/analysisStateManager.ts" "localStorage.getItem"

echo ""
echo -e "${BLUE}🏗️  Checking Backend Configuration${NC}"
echo ""

# Check backend exports router
check_contains "apps/backend/src/routes/report.ts" "export default"

# Check backend index imports routes
check_contains "apps/backend/src/index.ts" "import reportRoute"

# Check tsconfig for ESM
check_contains "apps/backend/tsconfig.json" "\"module\": \"ESNext\""

echo ""
echo -e "${BLUE}⚙️  Checking Package Configurations${NC}"
echo ""

# Check frontend has next dependency
check_contains "apps/frontend/package.json" "\"next\""

# Check backend has express dependency
check_contains "apps/backend/package.json" "\"express\""

# Check dev script exists
check_file "dev.sh"

echo ""
echo -e "${BLUE}🔄 Checking Environment Setup${NC}"
echo ""

if [ -f "apps/backend/.env.local" ] || [ -f ".env.local.example" ]; then
    echo -e "${GREEN}✓${NC} Environment files exist"
else
    echo -e "${YELLOW}⚠${NC}  No .env.local found (will be created on startup)"
fi

echo ""
echo "======================================"
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}✅ All checks passed!${NC}"
    echo ""
    echo -e "${BLUE}Next Steps:${NC}"
    echo "1. Run: ${YELLOW}chmod +x dev.sh${NC} (on Linux/Mac)"
    echo "2. Run: ${YELLOW}./dev.sh${NC} (or bash dev.sh)"
    echo "3. Open: ${YELLOW}http://localhost:3000${NC}"
    echo "4. See TESTING.md for test scenarios"
else
    echo -e "${RED}❌ Found $ERRORS issues${NC}"
    echo ""
    echo "Please fix the missing files or configurations listed above."
fi

echo ""