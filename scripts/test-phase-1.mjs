import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const walk = (directory) =>
  fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? walk(path.join(directory, entry.name))
        : [path.join(directory, entry.name)],
    );

const tests = ["lib", "components", "scripts"]
  .flatMap(walk)
  .filter(
    (file) =>
      /\.test\.tsx?$/.test(file) && !file.includes(".integration.test."),
  );

// Do not load .env.local: database integration tests are excluded and service
// credentials are replaced, so this suite cannot create production test leads.
const env = {
  ...process.env,
  DATABASE_URL: "postgresql://qa:qa@localhost/phase1",
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_bG9jYWxob3N0JA",
  CLERK_SECRET_KEY: "sk_test_local",
  CLERK_WEBHOOK_SECRET: "whsec_local",
};
for (const key of [
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "RESEND_API_KEY",
  "WHATSAPP_ACCESS_TOKEN",
  "WHATSAPP_PHONE_NUMBER_ID",
  "SMS_API_KEY",
  "SMS_API_URL",
  "TURNSTILE_SECRET_KEY",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
  "GROQ_API_KEY",
  "GEMINI_API_KEY",
  "OPENROUTER_API_KEY",
  "INNGEST_EVENT_KEY",
  "INNGEST_SIGNING_KEY",
])
  env[key] = "";

const result = spawnSync(
  process.execPath,
  ["--import", "tsx", "--test", "--test-concurrency=1", ...tests],
  { env, encoding: "utf8" },
);
fs.mkdirSync("docs/phase-1-qa", { recursive: true });
fs.writeFileSync(
  "docs/phase-1-qa/unit-tests.txt",
  (result.stdout ?? "") + (result.stderr ?? ""),
);
process.stdout.write(result.stdout ?? "");
process.stderr.write(result.stderr ?? "");
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
