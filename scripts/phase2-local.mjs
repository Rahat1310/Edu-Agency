import { spawn } from "node:child_process";
import { resolve } from "node:path";
// Placeholder credentials override .env.local in the child. No mail, forms or
// student data are involved. Build/dev use the same SELECT-only local snapshot.
const env = { ...process.env, DATABASE_URL: "postgresql://qa:qa@phase2.invalid/qa", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_bG9jYWxob3N0JA", CLERK_SECRET_KEY: "sk_test_local", CLERK_WEBHOOK_SECRET: "whsec_local", NODE_OPTIONS: `--require="${resolve("scripts/phase2-isolated-preload.cjs").replaceAll("\\", "/")}"`, NEXT_TELEMETRY_DISABLED: "1" };
for (const key of Object.keys(env)) if (/^(UPSTASH_|RESEND_|WHATSAPP_ACCESS_|SMS_|TURNSTILE_|INNGEST_|GROQ_|GEMINI_|OPENROUTER_)/.test(key)) delete env[key];
const command = process.argv[2] || "dev";
const args = command === "build" ? ["build", "--turbopack"] : [command, "--hostname", "127.0.0.1", "--port", "3100"];
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", ...args], { stdio: "inherit", env });
child.on("exit", (code) => { process.exitCode = code ?? 1; });
