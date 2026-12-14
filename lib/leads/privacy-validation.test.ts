import assert from "node:assert/strict";
import { test } from "node:test";
import { submitLead } from "./submit-lead";
import { submitEligibilityQuiz } from "./submit-quiz";

test("lead and eligibility backend handlers reject absent consent before any network or database operation", async () => {
  const originalFetch = globalThis.fetch;
  const originalUrl = process.env.UPSTASH_REDIS_REST_URL;
  const originalToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  process.env.UPSTASH_REDIS_REST_URL = "";
  process.env.UPSTASH_REDIS_REST_TOKEN = "";
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    throw new Error("Network disabled in consent test");
  };
  const contact = {
    name: "Phase One QA",
    phone: "+8801700000000",
    turnstileToken: "",
  };
  try {
    for (const consent of [undefined, false, "true"]) {
      const lead = await submitLead(
        { ...contact, destinationInterest: "china", consent },
        `phase1-lead-${String(consent)}`,
      );
      const quiz = await submitEligibilityQuiz(
        {
          ...contact,
          educationLevel: "hsc",
          destination: "china",
          budget: "8_15l",
          consent,
        },
        `phase1-quiz-${String(consent)}`,
      );
      for (const result of [lead, quiz]) {
        assert.equal(result.ok, false);
        if (!result.ok) {
          assert.equal(result.code, "validation");
          assert.ok(result.fields?.consent?.length);
        }
      }
    }
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
    else process.env.UPSTASH_REDIS_REST_URL = originalUrl;
    if (originalToken === undefined)
      delete process.env.UPSTASH_REDIS_REST_TOKEN;
    else process.env.UPSTASH_REDIS_REST_TOKEN = originalToken;
  }
});
