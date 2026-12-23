import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (process.platform !== "linux" || Number(process.versions.node.split(".")[0]) !== 24) {
  throw new Error("Build this deployment on Linux with Node.js 24.");
}
if (readdirSync(".").some((name) => name === ".env" || name.startsWith(".env."))) {
  throw new Error("Remove environment files from the build checkout first.");
}

const publicConfig = JSON.parse(readFileSync("deployment/cpanel-public.json", "utf8"));
for (const [key, value] of Object.entries(publicConfig)) {
  if (!key.startsWith("NEXT_PUBLIC_") || typeof value !== "string") {
    throw new Error("The public build config accepts only NEXT_PUBLIC_ string values.");
  }
}
if (!publicConfig.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
  throw new Error("Configure the Clerk publishable key before building.");
}

// No production credentials are needed to compile. Database-backed detail pages
// fall back to on-demand rendering when generateStaticParams cannot reach a DB.
// Webpack output avoids colons in Turbopack chunk names, which GitHub's
// artifact service rejects even when the build and runtime are Linux.
const result = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    ...publicConfig,
    NODE_ENV: "production",
    CPANEL_STANDALONE_BUILD: "1",
    NEXT_TELEMETRY_DISABLED: "1",
    DATABASE_URL: "postgresql://build:build@127.0.0.1:9/build",
    CLERK_SECRET_KEY: "sk_test_build_only_placeholder",
    CLERK_WEBHOOK_SECRET: "whsec_build_only_placeholder",
  },
});
process.exitCode = result.status ?? 1;

