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
  formatResponse(groqResponse) {
    // Enhanced formatting with plugins
    return md.render(groqResponse);
  }

  formatConciseResponse(groqResponse) {
    // Special formatting for concise responses
    let formatted = md.render(groqResponse);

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

class GroqAPI {
  constructor() {
    this.apiKey = process.env.GROQ_API_KEY;
    this.baseURL = "https://api.groq.com/openai/v1/chat/completions";
    this.model = "llama3-8b-8192"; // You can change this to your preferred model
    this.formatter = new AdvancedFormatter();
    this.formatter.setupCustomRenderer();
  }

  async processText(text) {
    console.log("🔍 Groq API - Starting request...");
    console.log("🔍 Groq API - API Key exists:", !!this.apiKey);
    console.log("🔍 Groq API - Base URL:", this.baseURL);
    console.log("🔍 Groq API - Model:", this.model);
    console.log("🔍 Groq API - Input text length:", text.length);

    if (!this.apiKey) {
      console.error("❌ Groq API - No API key configured");
      throw new Error("Groq API key not configured");
    }

    // Enhanced prompt to encourage Markdown formatting
    const enhancedPrompt = `Please answer the following question in a clear, coherent, and concise manner, providing accurate information and practical examples if applicable. Use Markdown formatting to structure your response with:

- **Bold text** for important concepts
- *Italic text* for emphasis
- Bullet points for lists
- Code blocks with \`\`\` for code examples
- Headers with # for sections

Question: ${text}

Answer:`;

    try {
      console.log("🔍 Groq API - Making request...");

      const response = await fetch(this.baseURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: "user",
              content: enhancedPrompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      console.log("🔍 Groq API - Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Groq API - Response error:", errorText);
        throw new Error(`Groq API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("🔍 Groq API - Raw response:", JSON.stringify(data, null, 2));

      if (!data.choices || data.choices.length === 0) {
        console.error("❌ Groq API - No choices in response");
        throw new Error("No response generated from Groq API");
      }

      const rawResult = data.choices[0].message.content;
      console.log(
        "✅ Groq API - Success, raw result:",
        rawResult.substring(0, 100) + "..."
      );

      // Format the response with Markdown
      const formattedResult = this.formatter.formatResponse(rawResult.trim());
      console.log(
        "✅ Groq API - Formatted result length:",
        formattedResult.length
      );

      return formattedResult;
    } catch (error) {
      console.error("❌ Groq API - Request failed:", error);
      console.error("❌ Groq API - Error details:", {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
      throw new Error(`Groq API request failed: ${error.message}`);
    }
  }

  // Concise answer method (4-10 lines)
  async processConciseText(questionText) {
    console.log("🔍 Groq API - Generating concise answer for:", questionText);

    if (!this.apiKey) {
      console.error("❌ Groq API - No API key configured");
      throw new Error("Groq API key not configured");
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
      console.log("🔍 Groq API - Making concise request...");

      const response = await fetch(this.baseURL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: "user",
              content: concisePrompt,
            },
          ],
          temperature: 0.6, // Slightly lower for more focused responses
          max_tokens: 250, // Even shorter for concise answers
        }),
      });

      console.log("🔍 Groq API - Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Groq API - Response error:", errorText);
        throw new Error(`Groq API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log(
        "🔍 Groq API - Raw concise response:",
        JSON.stringify(data, null, 2)
      );

      if (!data.choices || data.choices.length === 0) {
        console.error("❌ Groq API - No choices in response");
        throw new Error("No response generated from Groq API");
      }

      const rawResult = data.choices[0].message.content;
      console.log(
        "✅ Groq API - Success, concise result:",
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
        "✅ Groq API - Formatted concise result length:",
        formattedResult.length
      );

      return formattedResult;
    } catch (error) {
      console.error("❌ Groq API - Concise request failed:", error);
      console.error("❌ Groq API - Error details:", {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
      throw new Error(`Groq API concise request failed: ${error.message}`);
    }
  }
}

export default GroqAPI;
