# QA API Testing Guide

## 🚀 Quick Start

1. **Start the server:**

   ```bash
   cd server
   npm run dev
   ```

2. **Server will run on:** `http://localhost:5000`

## 📋 Available Endpoints

### 1. Single Question Processing

- **URL:** `POST /api/qa/single`
- **Description:** Process a single question (<500 characters)
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "question": "What is the capital of France?"
  }
  ```

### 2. Batch Question Processing

- **URL:** `POST /api/qa/batch`
- **Description:** Process multiple questions (max 20)
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "questions": [
      "What is the capital of France?",
      "How does photosynthesis work?",
      "What is machine learning?"
    ]
  }
  ```

### 3. Get Answer by ID

- **URL:** `GET /api/qa/answers/:id`
- **Description:** Retrieve a specific answer by its ID
- **Example:** `GET /api/qa/answers/64f8a1b2c3d4e5f6a7b8c9d0`

### 4. Get All Answers (Admin/Monitoring)

- **URL:** `GET /api/qa/answers`
- **Description:** Get paginated list of all answers
- **Query Parameters:**
  - `page` (default: 1)
  - `limit` (default: 10)
  - `status` (optional: "completed", "failed", "pending")
- **Example:** `GET /api/qa/answers?page=1&limit=5&status=completed`

## 🧪 Postman Testing

### Step 1: Create Collection

1. Open Postman
2. Create new collection: "QA-Batch API"
3. Set base URL: `http://localhost:5000`

### Step 2: Test Single Question

1. **New Request:** "Single Question"
2. **Method:** POST
3. **URL:** `{{baseUrl}}/api/qa/single`
4. **Headers:**
   - Key: `Content-Type`
   - Value: `application/json`
5. **Body (raw JSON):**
   ```json
   {
     "question": "What is artificial intelligence?"
   }
   ```

### Step 3: Test Batch Questions

1. **New Request:** "Batch Questions"
2. **Method:** POST
3. **URL:** `{{baseUrl}}/api/qa/batch`
4. **Headers:**
   - Key: `Content-Type`
   - Value: `application/json`
5. **Body (raw JSON):**
   ```json
   {
     "questions": [
       "What is the capital of France?",
       "How does photosynthesis work?",
       "What is machine learning?",
       "Explain quantum computing",
       "What is blockchain technology?"
     ]
   }
   ```

### Step 4: Test Get Answer by ID

1. **New Request:** "Get Answer by ID"
2. **Method:** GET
3. **URL:** `{{baseUrl}}/api/qa/answers/{answerId}`
   - Replace `{answerId}` with actual ID from previous responses

### Step 5: Test Get All Answers

1. **New Request:** "Get All Answers"
2. **Method:** GET
3. **URL:** `{{baseUrl}}/api/qa/answers?page=1&limit=5`

## 📊 Expected Responses

### ✅ Successful Single Question Response

```json
{
  "success": true,
  "data": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "question": "What is artificial intelligence?",
    "answer": "Artificial intelligence (AI) is...",
    "apiUsed": "gemini",
    "processingTime": 1250,
    "status": "completed"
  },
  "message": "Question processed successfully"
}
```

### ✅ Successful Batch Response

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "index": 0,
        "id": "64f8a1b2c3d4e5f6a7b8c9d0",
        "question": "What is the capital of France?",
        "answer": "The capital of France is Paris...",
        "apiUsed": "gemini",
        "processingTime": 1200,
        "status": "completed"
      }
    ],
    "totalQuestions": 5,
    "successfulQuestions": 4,
    "failedQuestions": 1,
    "totalProcessingTime": 8500
  },
  "message": "Batch processing completed"
}
```

### ❌ Error Responses

#### Missing Question

```json
{
  "error": "Question is required"
}
```

#### Question Too Long

```json
{
  "error": "Question must be less than 500 characters"
}
```

#### Invalid Batch Format

```json
{
  "error": "Questions array is required"
}
```

## 🔧 Environment Setup

### Required Environment Variables

Create a `.env` file in the server directory:

```env
# API Keys (get these from respective services)
GEMINI_API_KEY=your_gemini_api_key_here
HUGGING_FACE_API_KEY=your_hugging_face_api_key_here
GROQ_API_KEY=your_groq_api_key_here

# Server Configuration
PORT=5000
MONGODB_URI=mongodb://localhost:27017/qa-batch
```

### Getting API Keys

1. **Gemini API Key:**

   - Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key

2. **Hugging Face API Key:**

   - Go to [Hugging Face](https://huggingface.co/settings/tokens)
   - Create a new access token

3. **Groq API Key:**
   - Go to [Groq Console](https://console.groq.com/)
   - Create a new API key

## 🐛 Troubleshooting

### Common Issues

1. **Server won't start:**

   - Check if MongoDB is running
   - Verify all dependencies are installed: `npm install`

2. **API calls fail:**

   - Check if API keys are set in `.env`
   - Verify internet connection
   - Check console logs for specific error messages

3. **Database errors:**

   - Ensure MongoDB is running
   - Check MongoDB connection string in `.env`

4. **CORS errors (if testing from frontend):**
   - CORS is already configured in the server
   - If issues persist, check the CORS configuration

### Testing Without API Keys

If you don't have API keys yet, the endpoints will return errors like:

```json
{
  "error": "Failed to process question",
  "message": "Gemini API key not configured"
}
```

This is expected behavior and helps verify the endpoints are working correctly.

## 📈 Performance Monitoring

The API tracks:

- Processing time for each question
- Which API was used (Gemini/Hugging Face/Groq)
- Success/failure status
- Error messages for debugging

## 🔄 Additional Endpoints (Optional)

You can also test these existing endpoints:

- `GET /health` - Server health check
- `GET /api/config` - Get API configuration
- `POST /api/process-questions` - Direct API processing (legacy)

## 🎯 Next Steps

1. **Set up API keys** in your `.env` file
2. **Test all endpoints** using Postman
3. **Create frontend** to consume these APIs
4. **Add authentication** if needed
5. **Implement rate limiting** for production use

## 📞 Support

If you encounter issues:

1. Check the server console logs
2. Verify all environment variables are set
3. Ensure MongoDB is running
4. Test with the provided Postman collection
