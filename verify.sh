#!/bin/bash

echo "🔍 College Management System - Installation Verification"
echo "=========================================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo -n "Checking Node.js... "
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} Found: $NODE_VERSION"
else
    echo -e "${RED}✗${NC} Not found. Please install Node.js v18+"
    exit 1
fi

# Check npm
echo -n "Checking npm... "
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✓${NC} Found: $NPM_VERSION"
else
    echo -e "${RED}✗${NC} Not found"
    exit 1
fi

# Check MongoDB
echo -n "Checking MongoDB... "
if command -v mongod &> /dev/null; then
    MONGO_VERSION=$(mongod --version | head -1)
    echo -e "${GREEN}✓${NC} Found"
else
    echo -e "${YELLOW}⚠${NC} Not found. Please install MongoDB"
fi

echo ""
echo "📦 Checking Project Structure..."
echo ""

# Check backend
echo -n "Backend directory... "
if [ -d "backend" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
fi

echo -n "Backend package.json... "
if [ -f "backend/package.json" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
fi

echo -n "Backend .env... "
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Not found. Copy from .env.example"
fi

echo -n "Backend node_modules... "
if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Run: cd backend && npm install"
fi

echo -n "Uploads directory... "
if [ -d "backend/uploads" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Will be created automatically"
fi

# Check frontend
echo -n "Frontend directory... "
if [ -d "frontend" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
fi

echo -n "Frontend package.json... "
if [ -f "frontend/package.json" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${RED}✗${NC}"
fi

echo -n "Frontend node_modules... "
if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓${NC}"
else
    echo -e "${YELLOW}⚠${NC} Run: cd frontend && npm install"
fi

echo ""
echo "📄 Checking Documentation..."
echo ""

DOCS=("README.md" "QUICK_START.md" "IMPLEMENTATION_GUIDE.md" "API_DOCUMENTATION.md" "FEATURE_CHECKLIST.md" "PROJECT_SUMMARY.md")

for doc in "${DOCS[@]}"; do
    echo -n "$doc... "
    if [ -f "$doc" ]; then
        echo -e "${GREEN}✓${NC}"
    else
        echo -e "${RED}✗${NC}"
    fi
done

echo ""
echo "🔧 Checking Backend Files..."
echo ""

BACKEND_FILES=(
    "backend/server.js"
    "backend/config/db.js"
    "backend/models/User.js"
    "backend/models/Department.js"
    "backend/models/Student.js"
    "backend/controllers/authController.js"
    "backend/middleware/auth.js"
    "backend/routes/authRoutes.js"
)

for file in "${BACKEND_FILES[@]}"; do
    echo -n "$(basename $file)... "
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC}"
    else
        echo -e "${RED}✗${NC}"
    fi
done

echo ""
echo "🎨 Checking Frontend Files..."
echo ""

FRONTEND_FILES=(
    "frontend/src/main.jsx"
    "frontend/src/App.jsx"
    "frontend/src/index.css"
    "frontend/src/pages/Login.jsx"
    "frontend/src/components/Layout.jsx"
    "frontend/src/context/AuthContext.jsx"
    "frontend/src/services/api.js"
)

for file in "${FRONTEND_FILES[@]}"; do
    echo -n "$(basename $file)... "
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC}"
    else
        echo -e "${RED}✗${NC}"
    fi
done

echo ""
echo "📊 Summary"
echo "=========="
echo ""

# Count files
BACKEND_COUNT=$(find backend -type f -name "*.js" 2>/dev/null | wc -l)
FRONTEND_COUNT=$(find frontend/src -type f \( -name "*.jsx" -o -name "*.js" \) 2>/dev/null | wc -l)
DOC_COUNT=$(find . -maxdepth 1 -type f -name "*.md" 2>/dev/null | wc -l)

echo "Backend files: $BACKEND_COUNT"
echo "Frontend files: $FRONTEND_COUNT"
echo "Documentation files: $DOC_COUNT"

echo ""
echo "✅ Next Steps:"
echo ""
echo "1. Install dependencies:"
echo "   cd backend && npm install"
echo "   cd ../frontend && npm install"
echo ""
echo "2. Configure backend/.env with your email credentials"
echo ""
echo "3. Start MongoDB:"
echo "   mongod"
echo ""
echo "4. Start backend (Terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "5. Start frontend (Terminal 2):"
echo "   cd frontend && npm run dev"
echo ""
echo "6. Open browser:"
echo "   http://localhost:3000"
echo ""
echo "7. Login with:"
echo "   Email: admin@gmail.com"
echo "   Password: admin123"
echo ""
echo "📚 Read QUICK_START.md for detailed instructions"
echo ""
