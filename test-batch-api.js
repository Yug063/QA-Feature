import fetch from "node-fetch";

const testBatchConciseAPI = async () => {
  const testQuestions = [
    { id: "1", text: "What is JavaScript?" },
    { id: "2", text: "How does React work?" },
    { id: "3", text: "What is the difference between let and const?" },
    { id: "4", text: "Explain async/await in JavaScript" },
    { id: "5", text: "What is a closure in JavaScript?" },
  ];

  try {
    console.log("Testing batch concise API...");
    console.log("Questions to process:", testQuestions.length);

    const response = await fetch("http://localhost:5000/api/qa/batch-concise", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        questions: testQuestions,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error:", response.status, errorText);
      return;
    }

    const data = await response.json();

    console.log("\n=== Batch API Test Results ===");
    console.log("Success:", data.success);
    console.log("Total Questions:", data.data.totalQuestions);
    console.log("Successful:", data.data.successfulQuestions);
    console.log("Failed:", data.data.failedQuestions);
    console.log("Total Processing Time:", data.data.totalProcessingTime + "ms");

    console.log("\n=== Individual Results ===");
    data.data.results.forEach((result, index) => {
      console.log(`\nQuestion ${index + 1} (ID: ${result.id}):`);
      console.log("Question:", result.question);
      console.log("Answer:", result.answer);
      console.log("Status:", result.status);
      if (result.error) {
        console.log("Error:", result.error);
      }
    });
  } catch (error) {
    console.error("Test failed:", error.message);
  }
};

// Run the test
testBatchConciseAPI();
