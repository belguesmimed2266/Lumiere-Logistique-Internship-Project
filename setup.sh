#!/bin/bash

echo "🚀 Setting up Phone Management System..."

# Create backend directory if it doesn't exist
mkdir -p backend

# Install Python dependencies
echo "📦 Installing Python dependencies..."
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cd ..

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Install concurrently for running both servers
npm install --save-dev concurrently

echo "✅ Setup complete!"
echo ""
echo "To start the application:"
echo "1. Backend only: npm run backend"
echo "2. Frontend only: npm run dev"
echo "3. Both servers: npm run dev:full"
echo ""
echo "The application will be available at:"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:5000"
