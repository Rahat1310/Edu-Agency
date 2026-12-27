import { spawnSync } from "node:child_process";
const env = { ...process.env, DATABASE_URL: "postgresql://qa:qa@localhost/phase2", NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_bG9jYWxob3N0JA", CLERK_SECRET_KEY: "sk_test_local", CLERK_WEBHOOK_SECRET: "whsec_local" };
const result = spawnSync(process.execPath, ["--import", "tsx", "--test", "lib/programs-directory.test.ts", "lib/programs-href.test.ts", "lib/programs-compare.test.ts", "lib/university-links.test.ts", "lib/phase2-programs.test.ts"], { env, stdio: "inherit" });
process.exitCode = result.status ?? 1;
