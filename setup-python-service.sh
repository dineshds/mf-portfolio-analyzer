#!/bin/bash

# Setup script for Python CAS Parser microservice

echo "=== Setting up Python CAS Parser Microservice ==="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8 or higher."
    exit 1
fi

echo "✅ Python found: $(python3 --version)"

# Navigate to python-cas-parser directory
cd "$(dirname "$0")/python-cas-parser"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
else
    echo "✅ Virtual environment already exists"
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "📥 Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

echo ""
echo "✅ Setup complete!"
echo ""
echo "To start the Python CAS Parser service:"
echo "  cd python-cas-parser"
echo "  source venv/bin/activate"
echo "  python main.py"
echo ""
echo "Or use the convenience script:"
echo "  ./start-python-service.sh"
echo ""

