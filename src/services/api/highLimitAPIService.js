import GeminiAPI from "./geminiAPI.js";
import GroqAPI from "./groqAPI.js";

// Optimal free API combination
const apiConfig = {
  primary: {
    name: "Gemini 1.5 Flash",
    dailyLimit: 1000,
    rpm: 60,
    bestFor: "High-quality responses with code examples",
  },
  secondary: {
    name: "Groq (Llama 3.1)",
    dailyLimit: "generous",
    bestFor: "Fast answer generation with improved reasoning",
  },
};

class HighLimitAPIService {
  constructor() {
    this.geminiAPI = null;
    this.groqAPI = null;
    this.initializeAPIs();
  }

  initializeAPIs() {
    // Initialize API instances
    this.geminiAPI = new GeminiAPI();
    this.groqAPI = new GroqAPI();
  }

  async processQuestions(text) {
    try {
      // Try Gemini first (highest daily limit)
      return await this.geminiAPI.processText(text);
    } catch (error) {
      console.log(`Gemini API failed: ${error.message}`);
      try {
        // Fallback to Groq
        return await this.groqAPI.processText(text);
      } catch (error) {
        console.log(`Groq API failed: ${error.message}`);
        throw new Error("All APIs failed");
      }
    }
  }

  async processConciseQuestion(text) {
    try {
      // Try Gemini first with concise prompt
      return await this.geminiAPI.processConciseText(text);
    } catch (error) {
      console.log(`Gemini API failed: ${error.message}`);
      try {
        // Fallback to Groq with concise prompt
        return await this.groqAPI.processConciseText(text);
      } catch (error) {
        console.log(`Groq API failed: ${error.message}`);
        throw new Error("All APIs failed");
      }
    }
  }

  getApiConfig() {
    return apiConfig;
  }
}

export { HighLimitAPIService, apiConfig };
