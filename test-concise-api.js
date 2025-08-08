// Simple test script for the concise API endpoint
import fetch from "node-fetch";

async function testConciseAPI() {
  try {
    console.log("🧪 Testing concise API endpoint...");

    const response = await fetch("http://localhost:5000/api/qa/concise", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        question: "What is artificial intelligence?",
      }),
    });

    const data = await response.json();

    if (response.ok) {
      console.log("✅ API test successful!");
      console.log("📝 Answer:", data.data.answer);
      console.log("⏱️ Processing time:", data.data.processingTime, "ms");
      console.log("🤖 API used:", data.data.apiUsed);
    } else {
      console.error("❌ API test failed:", data);
    }
  } catch (error) {
    console.error("❌ Test error:", error.message);
  }
}

// Run the test
testConciseAPI();
