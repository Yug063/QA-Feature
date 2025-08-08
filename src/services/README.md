# API Services Structure

This directory contains the multi-API service implementation with fallback functionality.

## Structure

```
services/
├── api/
│   ├── highLimitAPIService.js    # Main service orchestrator
│   ├── geminiAPI.js             # Gemini API implementation
│   ├── huggingFaceAPI.js        # Hugging Face API implementation
│   └── groqAPI.js              # Groq API implementation
└── index.js                     # Service exports
```

## Usage

### 1. Environment Variables

Add these to your `.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key_here
HUGGING_FACE_API_KEY=your_hugging_face_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

### 2. Import and Use

```javascript
import { HighLimitAPIService } from "../services/index.js";

const apiService = new HighLimitAPIService();

// Process text with automatic fallback
const result = await apiService.processQuestions("Your text here");
```

### 3. API Endpoints

- `POST /api/process-questions` - Process text with multi-API fallback
- `GET /api/config` - Get API configuration information

## API Configuration

The service uses this configuration:

- **Primary**: Gemini 2.5 Flash-Lite (1000 daily limit, 15 RPM)
- **Secondary**: Hugging Face (1000 daily limit, 300 hourly limit)
- **Tertiary**: Groq (generous limits)

## Fallback Strategy

1. Try Gemini API first (highest daily limit)
2. If Gemini fails, try Hugging Face
3. If Hugging Face fails, try Groq
4. If all fail, throw error

## Error Handling

Each API implementation includes proper error handling and logging for debugging.
