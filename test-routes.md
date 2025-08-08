# Testing API Routes in Postman

## Prerequisites

1. Make sure your server is running: `npm run dev`
2. Your server should be running on `http://localhost:5000` (or your configured PORT)

## API Endpoints to Test

### 1. Health Check (Basic Server Test)

- **Method**: GET
- **URL**: `http://localhost:5000/health`
- **Expected Response**:

```json
{
  "status": "Welcome to vistagram"
}
```

### 2. Get API Configuration

- **Method**: GET
- **URL**: `http://localhost:5000/api/config`
- **Expected Response**:

```json
{
  "success": true,
  "config": {
    "primary": {
      "name": "Gemini 2.5 Flash-Lite",
      "dailyLimit": 1000,
      "rpm": 15,
      "bestFor": "Question separation and enhancement"
    },
    "secondary": {
      "name": "Hugging Face",
      "dailyLimit": 1000,
      "hourlyLimit": 300,
      "bestFor": "Text processing and fallback"
    },
    "tertiary": {
      "name": "Groq",
      "dailyLimit": "generous",
      "bestFor": "Fast answer generation"
    }
  }
}
```

### 3. Process Questions (Requires API Keys)

- **Method**: POST
- **URL**: `http://localhost:5000/api/process-questions`
- **Headers**:
  - `Content-Type: application/json`
- **Body** (raw JSON):

```json
{
  "text": "Hello, how are you?"
}
```

## Postman Setup Steps

### Step 1: Create a New Collection

1. Open Postman
2. Click "New" → "Collection"
3. Name it "QA-Batch API Tests"

### Step 2: Add Health Check Request

1. Click "Add request" in your collection
2. Name: "Health Check"
3. Method: GET
4. URL: `http://localhost:5000/health`
5. Click "Send"

### Step 3: Add Config Request

1. Click "Add request" in your collection
2. Name: "Get API Config"
3. Method: GET
4. URL: `http://localhost:5000/api/config`
5. Click "Send"

### Step 4: Add Process Questions Request

1. Click "Add request" in your collection
2. Name: "Process Questions"
3. Method: POST
4. URL: `http://localhost:5000/api/process-questions`
5. Go to "Headers" tab:
   - Key: `Content-Type`
   - Value: `application/json`
6. Go to "Body" tab:
   - Select "raw"
   - Select "JSON" from dropdown
   - Enter:

```json
{
  "text": "Hello, how are you?"
}
```

7. Click "Send"

## Expected Results

### ✅ Success Cases:

- **Health Check**: Should return status 200 with welcome message
- **Config**: Should return status 200 with API configuration
- **Process Questions**:
  - If API keys are configured: Should return processed text
  - If API keys are missing: Should return error about missing API keys

### ❌ Error Cases:

- **Server not running**: Connection refused
- **Missing text in body**: 400 Bad Request
- **Missing API keys**: 500 Internal Server Error with specific error message

## Troubleshooting

### If routes return 404:

1. Check if server is running: `npm run dev`
2. Verify the route paths in `apiRoutes.js`
3. Check if routes are properly imported in `index.js`

### If routes return 500:

1. Check console logs for error messages
2. Verify API keys are set in `.env` file
3. Check if all required dependencies are installed

### If routes work but API calls fail:

1. Verify API keys are correct
2. Check internet connection
3. Verify API endpoints are accessible

## Quick Test Commands

You can also test with curl:

```bash
# Health check
curl http://localhost:5000/health

# Get config
curl http://localhost:5000/api/config

# Process questions
curl -X POST http://localhost:5000/api/process-questions \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello, how are you?"}'
```
