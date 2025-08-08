// Enhanced test script for the concise API endpoint with better formatting
import fetch from "node-fetch";

async function testEnhancedConciseAPI() {
  const testQuestions = [
    "What is artificial intelligence?",
    "How does machine learning work?",
    "What are neural networks?",
    "Explain blockchain technology",
    "What is cloud computing?",
  ];

  console.log("🧪 Testing enhanced concise API endpoint...\n");

  for (let i = 0; i < testQuestions.length; i++) {
    const question = testQuestions[i];
    console.log(`📝 Test ${i + 1}: ${question}`);

    try {
      const response = await fetch("http://localhost:5000/api/qa/concise", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log("✅ Success!");
        console.log("📝 Answer:", data.data.answer);
        console.log("⏱️ Processing time:", data.data.processingTime, "ms");
        console.log("🤖 API used:", data.data.apiUsed);
        console.log("📊 Answer type:", data.data.answerType);
        console.log("---");
      } else {
        console.error("❌ Failed:", data);
        console.log("---");
      }

      // Wait 2 seconds between requests to avoid rate limiting
      if (i < testQuestions.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error("❌ Test error:", error.message);
      console.log("---");
    }
  }

  console.log("🎉 Enhanced concise API testing completed!");
}

// Run the enhanced test
testEnhancedConciseAPI();
