#!/bin/bash

# HR Backend Startup Script

echo "🚀 Starting HR Attendance Dashboard Backend..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created. You can customize it if needed."
    echo ""
fi

# Check if dependencies are installed
echo "📦 Checking Python dependencies..."
pip show django > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
    echo "✅ Dependencies installed."
    echo ""
else
    echo "✅ Dependencies already installed."
    echo ""
fi

# Start the server
echo "🌐 Starting Django server on http://localhost:8000"
echo "📚 API Documentation: http://localhost:8000/api/v1/"
echo ""
echo "Default credentials:"
echo "  Username: admin"
echo "  Password: admin123"
echo ""
echo "Press Ctrl+C to stop the server"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

python manage.py runserver 8000
