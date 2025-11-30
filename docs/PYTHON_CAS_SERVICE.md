# CAMS CAS PDF Import with Python Casparser

## Architecture

The CAMS CAS PDF import feature uses a **microservices architecture**:

1. **Next.js Frontend & API** (Node.js) - Handles UI and API routing
2. **Python Casparser Service** (Python/FastAPI) - Specialized CAS PDF parsing

```
Browser → Next.js API (/api/import-cas) → Python Service (:8000/parse-cas) → casparser library
```

## Why This Approach?

- **casparser** is the industry-standard library for CAMS/KFintech CAS parsing
- Written in Python, it handles all edge cases and format variations
- Microservice architecture keeps concerns separated
- Easy to scale and deploy independently

## Setup Instructions

### Step 1: Set Up Python Service

```bash
# Navigate to project root
cd mf-portfolio

# Run setup script (one-time)
./setup-python-service.sh
```

This will:
- Create a Python virtual environment
- Install casparser and dependencies
- Set up the FastAPI service

### Step 2: Start Python Service

In a **separate terminal**:

```bash
cd mf-portfolio
./start-python-service.sh
```

The Python service will start on `http://localhost:8000`

You should see:
```
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### Step 3: Start Next.js App

In another terminal:

```bash
cd mf-portfolio
npm run dev
```

The Next.js app will start on `http://localhost:3000`

### Step 4: Use the Import Feature

1. Open http://localhost:3000
2. Click **"Import CAS"**
3. Upload your CAMS CAS PDF
4. Enter password (DOB in DDMMYYYY or PAN)
5. Click **"Parse PDF"**

## Project Structure

```
mf-portfolio/
├── python-cas-parser/          # Python microservice
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt        # Python dependencies
│   ├── venv/                   # Virtual environment (created by setup)
│   └── README.md              # Python service docs
├── app/api/import-cas/
│   └── route.ts               # Next.js API (proxies to Python)
├── setup-python-service.sh    # Setup script
└── start-python-service.sh    # Start script
```

## Manual Setup (Alternative)

If the scripts don't work, here's the manual process:

```bash
# 1. Navigate to python service
cd mf-portfolio/python-cas-parser

# 2. Create virtual environment
python3 -m venv venv

# 3. Activate it
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate  # Windows

# 4. Install dependencies
pip install -r requirements.txt

# 5. Run the service
python main.py
# or with auto-reload:
uvicorn main:app --reload
```

## Testing the Python Service

Test if the service is running:

```bash
curl http://localhost:8000/health
# Should return: {"status":"healthy"}
```

Test PDF parsing:

```bash
curl -X POST http://localhost:8000/parse-cas \
  -F "file=@/path/to/your/cas.pdf" \
  -F "password=YOUR_PASSWORD"
```

## Troubleshooting

### Error: "CAS Parser service is not running"

**Solution:** Start the Python service in a separate terminal:
```bash
cd mf-portfolio
./start-python-service.sh
```

### Error: "Cannot find module 'casparser'"

**Solution:** Run the setup script or install dependencies manually:
```bash
cd python-cas-parser
source venv/bin/activate
pip install -r requirements.txt
```

### Port 8000 already in use

**Solution:** Kill the existing process or change the port:
```bash
# Kill existing process
lsof -ti:8000 | xargs kill -9

# Or change port in python-cas-parser/main.py
# Change: uvicorn.run(app, host="0.0.0.0", port=8001)
```

### Python not found

**Solution:** Install Python 3.8 or higher:
```bash
# macOS (using Homebrew)
brew install python3

# Ubuntu/Debian
sudo apt-get install python3 python3-pip python3-venv

# Check version
python3 --version
```

## Production Deployment

### Docker Deployment

Create `python-cas-parser/Dockerfile`:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t cas-parser ./python-cas-parser
docker run -p 8000:8000 cas-parser
```

### Environment Variables

Set `PYTHON_CAS_PARSER_URL` if the Python service runs on a different host:

```bash
# .env.local
PYTHON_CAS_PARSER_URL=http://cas-parser-service:8000
```

## API Response Format

The Python service returns:

```json
{
  "success": true,
  "transactions": [
    {
      "schemeName": "HDFC Mid-Cap Opportunities Fund - Growth",
      "folioNumber": "12345/67",
      "date": "2024-04-01",
      "type": "Purchase",
      "units": 100.5,
      "nav": 45.67,
      "amount": 4590.00
    }
  ],
  "totalFound": 150,
  "investorInfo": {
    "name": "John Doe",
    "email": "john@example.com",
    "mobile": "9876543210"
  },
  "statementPeriod": {
    "from": "2024-04-01",
    "to": "2025-03-31"
  },
  "casType": "DETAILED"
}
```

## Benefits of This Architecture

✅ **Reliable Parsing** - Uses battle-tested casparser library  
✅ **Easy Maintenance** - Python service can be updated independently  
✅ **Better Error Handling** - Specialized library handles edge cases  
✅ **Scalable** - Can deploy Python service separately  
✅ **Format Support** - Supports both CAMS and KFintech CAS formats  

## Next Steps

- [ ] Deploy Python service to a cloud provider
- [ ] Add caching for parsed results
- [ ] Support batch import of multiple CAS files
- [ ] Add progress tracking for large files

