#!/bin/bash

echo "🏫 College Management System - Setup Script"
echo "==========================================="

# Backend Setup
echo ""
echo "📦 Setting up Backend..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo "Backend dependencies already installed"
fi

# Create uploads directory
if [ ! -d "uploads" ]; then
    mkdir uploads
    echo "✓ Created uploads directory"
fi

# Check .env file
if [ ! -f ".env" ]; then
    echo "⚠️  Please configure .env file with your settings"
    echo "   - Update MONGO_URI if needed"
    echo "   - Add Gmail credentials for email service"
else
    echo "✓ .env file exists"
fi

cd ..

# Frontend Setup
echo ""
echo "📦 Setting up Frontend..."
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
else
    echo "Frontend dependencies already installed"
fi

cd ..

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Start MongoDB: mongod"
echo "2. Configure backend/.env with your email credentials"
echo "3. Start backend: cd backend && npm run dev"
echo "4. Start frontend: cd frontend && npm run dev"
echo ""
echo "🔐 Default Admin Login:"
echo "   Email: admin@gmail.com"
echo "   Password: admin123"
echo ""
echo "🌐 Access the application at: http://localhost:3000"
