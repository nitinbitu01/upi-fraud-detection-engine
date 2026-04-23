#!/bin/bash

echo "============================================================"
echo "FraudNova Frontend Setup"
echo "============================================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo "Node.js version:"
node --version
echo ""

# Setup Frontend App
echo "============================================================"
echo "Setting up User Payment App (Frontend)..."
echo "============================================================"
cd frontend
echo "Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install frontend dependencies"
    exit 1
fi
echo "User Payment App setup complete!"
cd ..
echo ""

# Setup Admin Dashboard
echo "============================================================"
echo "Setting up Admin Dashboard..."
echo "============================================================"
cd admin-dashboard
echo "Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install admin dashboard dependencies"
    exit 1
fi
echo "Admin Dashboard setup complete!"
cd ..
echo ""

echo "============================================================"
echo "Setup Complete!"
echo "============================================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Make sure backend services are running on port 8100:"
echo "   cd fraudnova-v7.1-enhanced"
echo "   docker-compose up -d"
echo ""
echo "2. In a new terminal, start the User Payment App:"
echo "   cd frontend"
echo "   npm run dev"
echo "   Access at: http://localhost:3000"
echo ""
echo "3. In another terminal, start the Admin Dashboard:"
echo "   cd admin-dashboard"
echo "   npm run dev"
echo "   Access at: http://localhost:3001"
echo ""
echo "Demo Credentials:"
echo "  User App: UPI (test@upi) PIN (123456)"
echo "  Admin: Email (admin@fraudnova.com) Password (admin123)"
echo ""
echo "============================================================"
