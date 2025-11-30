# CAS Parser Python Microservice

This is a Python microservice that uses the `casparser` library to parse CAMS/KFintech Consolidated Account Statement (CAS) PDFs.

## Setup

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Installation

1. Create a virtual environment:
```bash
cd python-cas-parser
python3 -m venv venv
```

2. Activate the virtual environment:
```bash
# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Service

### Development Mode
```bash
python main.py
```

The service will start on `http://localhost:8000`

### Using uvicorn directly (with auto-reload):
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check
```bash
GET http://localhost:8000/health
```

### Parse CAS PDF
```bash
POST http://localhost:8000/parse-cas
Content-Type: multipart/form-data

Fields:
- file: PDF file (multipart/form-data)
- password: Password for PDF (DOB in DDMMYYYY format or PAN)
```

## Testing

Test with curl:
```bash
curl -X POST http://localhost:8000/parse-cas \
  -F "file=@/path/to/cas.pdf" \
  -F "password=01011990"
```

## Integration with Next.js

The Next.js API route at `/api/import-cas` will proxy requests to this Python service running on port 8000.

Make sure this service is running before using the Import CAS feature in the web app.

## Production Deployment

For production, you can deploy this as:
- A Docker container
- AWS Lambda function
- Google Cloud Run
- Heroku
- Any Python hosting service

Example Docker deployment:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY main.py .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## Troubleshooting

### "casparser not found"
Make sure you've activated the virtual environment and installed dependencies.

### Port 8000 already in use
Change the port in `main.py` or when running uvicorn:
```bash
uvicorn main:app --port 8001
```

### CORS errors
The service is configured to allow requests from localhost:3000 and localhost:3001. If your Next.js app runs on a different port, update the CORS configuration in `main.py`.

