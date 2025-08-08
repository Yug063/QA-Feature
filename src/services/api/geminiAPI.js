// services/geminiService.js
import dotenv from "dotenv";
import MarkdownIt from "markdown-it";
import markdownItHighlightjs from "markdown-it-highlightjs";

dotenv.config();

// Initialize Markdown formatter with syntax highlighting
const md = new MarkdownIt({
  html: true, // Enable HTML tags
  xhtmlOut: true, // Use '/' to close single tags
  breaks: true, // Convert '\n' in paragraphs into <br>
  linkify: true, // Autoconvert URL-like text to links
  typographer: true, // Enable smart quotes and other typographic replacements
}).use(markdownItHighlightjs);

class AdvancedFormatter {
  formatResponse(geminiResponse) {
    // Enhanced formatting with plugins
    return md.render(geminiResponse);
  }

  formatConciseResponse(geminiResponse) {
    // Special formatting for concise responses
    let formatted = md.render(geminiResponse);

    // Add concise-specific styling
    formatted = formatted.replace(
      /<p>/g,
      '<p class="text-gray-800 leading-relaxed mb-2">'
    );

    // Style bold text for key concepts
    formatted = formatted.replace(
      /<strong>/g,
      '<strong class="font-semibold text-gray-900">'
    );

    // Style italic text for emphasis
    formatted = formatted.replace(/<em>/g, '<em class="italic text-gray-700">');

    return formatted;
  }

  // Enhanced custom renderer for better code formatting
  setupCustomRenderer() {
    // Override code block rendering for better styling with copy button
    md.renderer.rules.code_block = function (tokens, idx) {
      const token = tokens[idx];
      const langName = token.info || "text";
      const codeContent = token.content;
      const uniqueId = `code-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      return `
        <div class="relative bg-gray-100 rounded-lg border border-gray-200 overflow-hidden">
          <div class="flex items-center justify-between bg-gray-200 px-4 py-2 border-b border-gray-300">
            <span class="text-xs font-medium text-gray-600 uppercase">${langName}</span>
            <button 
              onclick="copyCode('${uniqueId}')" 
              class="text-xs bg-white hover:bg-gray-50 text-gray-700 px-2 py-1 rounded border border-gray-300 transition-colors duration-200"
            >
              Copy
            </button>
          </div>
          <pre class="p-4 overflow-x-auto"><code id="${uniqueId}" class="language-${langName} hljs">${codeContent}</code></pre>
        </div>
        <script>
          function copyCode(elementId) {
            const codeElement = document.getElementById(elementId);
            const text = codeElement.textContent;
            navigator.clipboard.writeText(text).then(() => {
              const button = codeElement.parentElement.previousElementSibling.querySelector('button');
              const originalText = button.textContent;
              button.textContent = 'Copied!';
              button.classList.add('bg-green-100', 'text-green-700');
              setTimeout(() => {
                button.textContent = originalText;
                button.classList.remove('bg-green-100', 'text-green-700');
              }, 2000);
            }).catch(err => {
              console.error('Failed to copy code:', err);
            });
          }
        </script>
      `;
    };

    // Override inline code rendering
    md.renderer.rules.code_inline = function (tokens, idx) {
      const token = tokens[idx];
      return `<code class="bg-gray-200 px-1 py-0.5 rounded text-sm font-mono">${md.utils.escapeHtml(
        token.content
      )}</code>`;
    };
  }
}

class GeminiAPI {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.baseURL =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";
    this.requestCount = 0;
    this.lastReset = new Date();
    this.formatter = new AdvancedFormatter();
    this.formatter.setupCustomRenderer();
  }

  // Add rate limiting check
  checkRateLimit() {
    const now = new Date();
    const minutesPassed =
      (now.getTime() - this.lastReset.getTime()) / (1000 * 60);

    if (minutesPassed >= 1) {
      this.requestCount = 0;
      this.lastReset = now;
    }

    return this.requestCount < 60; // 60 requests per minute for Gemini 1.5
  }

  async generateAnswer(questionText) {
    console.log("🔍 Gemini API - Generating answer for:", questionText);

    if (!this.checkRateLimit()) {
      throw new Error(
        "Rate limit exceeded. Please wait before making more requests."
      );
    }

    if (!this.apiKey) {
      console.error("❌ Gemini API - No API key configured");
      throw new Error("Gemini API key not configured");
    }

    const prompt = `You are an expert AI assistant. Please provide a comprehensive, well-structured answer to the following question. 

**Requirements:**
- Use clear, engaging language
- Provide practical examples when relevant
- Include code examples with proper syntax highlighting
- Structure your response with headers and bullet points
- Use **bold** for important concepts and *italic* for emphasis

**Question:** ${questionText}

**Answer:**`;

    try {
      this.requestCount++;

      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: prompt, // Use the formatted prompt, not raw text
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.8,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048, // Much higher token limit for better responses
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
        ],
      };

      console.log("🔍 Gemini API - Making request...");

      const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log("🔍 Gemini API - Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error("❌ Gemini API - Error response:", errorData);

        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please try again later.");
        } else if (response.status === 403) {
          throw new Error("API key invalid or permissions denied.");
        } else {
          throw new Error(
            `Gemini API error: ${response.status} - ${
              errorData?.error?.message || "Unknown error"
            }`
          );
        }
      }

      const data = await response.json();
      console.log(
        "🔍 Gemini API - Raw response:",
        JSON.stringify(data, null, 2)
      );

      // Improved response parsing
      if (!data.candidates || data.candidates.length === 0) {
        console.error("❌ Gemini API - No candidates in response");
        throw new Error("No response generated");
      }

      const candidate = data.candidates[0];

      // Check if response was blocked
      if (candidate.finishReason === "SAFETY") {
        throw new Error("Response was blocked due to safety concerns");
      }

      if (
        !candidate.content ||
        !candidate.content.parts ||
        candidate.content.parts.length === 0
      ) {
        console.error("❌ Gemini API - Invalid content structure:", candidate);
        throw new Error("Invalid response structure");
      }

      const rawResult = candidate.content.parts[0].text;
      console.log(
        "✅ Gemini API - Success, raw result:",
        rawResult.substring(0, 100) + "..."
      );

      // Format the response with Markdown
      const formattedResult = this.formatter.formatResponse(rawResult.trim());
      console.log(
        "✅ Gemini API - Formatted result length:",
        formattedResult.length
      );

      return formattedResult;
    } catch (error) {
      console.error("❌ Gemini API - Request failed:", error);
      throw new Error(`Failed to generate answer: ${error.message}`);
    }
  }

  // For batch processing - generate multiple answers
  async generateBatchAnswers(questions) {
    const results = [];

    for (let i = 0; i < questions.length; i++) {
      try {
        console.log(`🔄 Processing question ${i + 1}/${questions.length}`);

        const answer = await this.generateAnswer(questions[i]);
        results.push({
          question: questions[i],
          answer: answer,
          success: true,
        });

        // Rate limiting delay - 4 seconds between requests (15 per minute)
        if (i < questions.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 4000));
        }
      } catch (error) {
        console.error(`❌ Failed to process question ${i + 1}:`, error);
        results.push({
          question: questions[i],
          answer: "Failed to generate answer. Please try again.",
          success: false,
          error: error.message,
        });
      }
    }

    return results;
  }

  // Compatibility method for the main service
  async processText(text) {
    return await this.generateAnswer(text);
  }

  // Concise answer method (4-10 lines)
  async processConciseText(questionText) {
    console.log("🔍 Gemini API - Generating concise answer for:", questionText);

    if (!this.checkRateLimit()) {
      throw new Error(
        "Rate limit exceeded. Please wait before making more requests."
      );
    }

    if (!this.apiKey) {
      console.error("❌ Gemini API - No API key configured");
      throw new Error("Gemini API key not configured");
    }

    const concisePrompt = `You are an expert AI assistant. Provide a concise, to-the-point answer in 4-10 lines maximum.

**Requirements:**
- Keep it short and direct (4-10 lines maximum)
- Focus on the most important points
- Use clear, simple language
- Use **bold** for key concepts
- Use *italic* for emphasis
- Use bullet points for lists when helpful
- No unnecessary details or lengthy explanations

**Question:** ${questionText}

**Answer:**`;

    try {
      this.requestCount++;

      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: concisePrompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.6, // Slightly lower for more focused responses
          topK: 40,
          topP: 0.9, // Slightly lower for more focused responses
          maxOutputTokens: 400, // Even shorter for concise answers
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
        ],
      };

      console.log("🔍 Gemini API - Making concise request...");

      const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log("🔍 Gemini API - Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        console.error("❌ Gemini API - Error response:", errorData);

        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please try again later.");
        } else if (response.status === 403) {
          throw new Error("API key invalid or permissions denied.");
        } else {
          throw new Error(
            `Gemini API error: ${response.status} - ${
              errorData?.error?.message || "Unknown error"
            }`
          );
        }
      }

      const data = await response.json();
      console.log(
        "🔍 Gemini API - Raw concise response:",
        JSON.stringify(data, null, 2)
      );

      if (!data.candidates || data.candidates.length === 0) {
        console.error("❌ Gemini API - No candidates in response");
        throw new Error("No response generated");
      }

      const candidate = data.candidates[0];

      if (candidate.finishReason === "SAFETY") {
        throw new Error("Response was blocked due to safety concerns");
      }

      if (
        !candidate.content ||
        !candidate.content.parts ||
        candidate.content.parts.length === 0
      ) {
        console.error("❌ Gemini API - Invalid content structure:", candidate);
        throw new Error("Invalid response structure");
      }

      const rawResult = candidate.content.parts[0].text;
      console.log(
        "✅ Gemini API - Success, concise result:",
        rawResult.substring(0, 100) + "..."
      );

      // Clean and format the concise response
      let cleanedResult = rawResult.trim();

      // Remove any "Answer:" prefix if present
      if (cleanedResult.startsWith("**Answer:**")) {
        cleanedResult = cleanedResult.replace("**Answer:**", "").trim();
      }

      // Ensure proper line breaks for readability
      cleanedResult = cleanedResult.replace(/\n\n+/g, "\n\n");

      // Format the response with Markdown for concise answers
      const formattedResult =
        this.formatter.formatConciseResponse(cleanedResult);
      console.log(
        "✅ Gemini API - Formatted concise result length:",
        formattedResult.length
      );

      return formattedResult;
    } catch (error) {
      console.error("❌ Gemini API - Concise request failed:", error);
      throw new Error(`Failed to generate concise answer: ${error.message}`);
    }
  }
}

export default GeminiAPI;
