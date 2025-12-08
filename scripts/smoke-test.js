#!/usr/bin/env node

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";

async function runTests() {
  console.log("=== FLUXO Smoke Test Suite ===\n");
  
  let passed = 0;
  let failed = 0;
  const results = [];

  async function test(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ${name}`);
      passed++;
      results.push({ name, status: "PASS" });
    } catch (error) {
      console.log(`[FAIL] ${name}: ${error.message}`);
      failed++;
      results.push({ name, status: "FAIL", error: error.message });
    }
  }

  // Test 1: Health Check
  await test("Health check endpoint", async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (data.status !== "healthy") throw new Error("Unhealthy status");
  });

  // Test 2: Posts API
  await test("GET /api/posts returns array", async () => {
    const res = await fetch(`${BASE_URL}/api/posts`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");
  });

  // Test 3: Replies API
  await test("GET /api/replies returns array", async () => {
    const res = await fetch(`${BASE_URL}/api/replies`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");
  });

  // Test 4: Keywords API
  await test("GET /api/keywords returns array", async () => {
    const res = await fetch(`${BASE_URL}/api/keywords`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");
  });

  // Test 5: Conversations API
  await test("GET /api/conversations returns array", async () => {
    const res = await fetch(`${BASE_URL}/api/conversations`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");
  });

  // Test 6: Analytics API
  await test("GET /api/analytics returns object", async () => {
    const res = await fetch(`${BASE_URL}/api/analytics`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (typeof data !== "object") throw new Error("Expected object");
  });

  // Test 7: Settings API
  await test("GET /api/settings returns object", async () => {
    const res = await fetch(`${BASE_URL}/api/settings`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (typeof data !== "object") throw new Error("Expected object");
  });

  // Test 8: Sales Reps API
  await test("GET /api/sales-reps returns array", async () => {
    const res = await fetch(`${BASE_URL}/api/sales-reps`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");
  });

  // Test 9: Pipeline Stages API
  await test("GET /api/pipeline-stages returns array", async () => {
    const res = await fetch(`${BASE_URL}/api/pipeline-stages`);
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Expected array");
  });

  // Test 10: AI Analyze endpoint
  await test("POST /api/ai/analyze accepts text", async () => {
    const res = await fetch(`${BASE_URL}/api/ai/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "What is the price?" }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    if (!data.analysis) throw new Error("Expected analysis object");
  });

  // Test 11: Create and delete post
  await test("POST /api/posts creates new post", async () => {
    const res = await fetch(`${BASE_URL}/api/posts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: "facebook",
        content: "Smoke test post - DELETE ME",
        status: "active",
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const post = await res.json();
    if (!post.id) throw new Error("Expected id in response");
    
    // Clean up
    const delRes = await fetch(`${BASE_URL}/api/posts/${post.id}`, { method: "DELETE" });
    if (!delRes.ok) throw new Error(`Delete failed: ${delRes.status}`);
  });

  // Test 12: Create and delete reply
  await test("POST /api/replies creates bilingual reply", async () => {
    const res = await fetch(`${BASE_URL}/api/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        replyEn: "Test reply in English",
        replyAr: "رد اختباري بالعربية",
        keywordsEn: ["test"],
        keywordsAr: ["اختبار"],
        isActive: true,
      }),
    });
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const reply = await res.json();
    if (!reply.id) throw new Error("Expected id in response");
    
    // Clean up
    const delRes = await fetch(`${BASE_URL}/api/replies/${reply.id}`, { method: "DELETE" });
    if (!delRes.ok) throw new Error(`Delete failed: ${delRes.status}`);
  });

  // Test 13: Webhook verification endpoint
  await test("GET /api/webhooks/meta handles verification", async () => {
    const verifyToken = "fluxo_webhook_verify_token";
    const challenge = "test_challenge_123";
    const res = await fetch(
      `${BASE_URL}/api/webhooks/meta?hub.mode=subscribe&hub.verify_token=${verifyToken}&hub.challenge=${challenge}`
    );
    // Should return 200 with challenge if token matches, or 403 if not
    if (res.status !== 200 && res.status !== 403) {
      throw new Error(`Unexpected status ${res.status}`);
    }
  });

  // Test 14: OAuth authorize endpoint exists
  await test("GET /api/oauth/meta/authorize returns proper response", async () => {
    const res = await fetch(`${BASE_URL}/api/oauth/meta/authorize?platform=facebook&userId=test`);
    // May return 500 if META_APP_ID not configured, but should not 404
    if (res.status === 404) throw new Error("Endpoint not found");
  });

  // Print summary
  console.log("\n=== Test Summary ===");
  console.log(`Total: ${passed + failed}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);

  if (failed > 0) {
    console.log("\nFailed Tests:");
    results.filter(r => r.status === "FAIL").forEach(r => {
      console.log(`  - ${r.name}: ${r.error}`);
    });
    process.exit(1);
  } else {
    console.log("\nAll tests passed!");
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error("Test suite failed:", err);
  process.exit(1);
});
