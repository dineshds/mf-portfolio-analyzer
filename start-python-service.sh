#!/bin/bash

# Start Python CAS Parser microservice

cd "$(dirname "$0")/python-cas-parser"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "❌ Virtual environment not found. Please run ./setup-python-service.sh first"
    exit 1
fi

# Activate virtual environment
source venv/bin/activate

# Start the service
echo "🚀 Starting Python CAS Parser service on http://localhost:8000"
echo "Press Ctrl+C to stop"
echo ""

python main.py

