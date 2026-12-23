import assert from "node:assert/strict";
import { once } from "node:events";
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { spawn } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import publicConfig from "../deployment/cpanel-public.json" with { type: "json" };

const temporary = mkdtempSync(join(tmpdir(), "cpanel-smoke-"));
cpSync(".deployment/cpanel", temporary, { recursive: true });
const server = spawn(process.execPath, [join(temporary, "app.js")], {
  cwd: temporary,
  stdio: ["ignore", "pipe", "pipe"],
  env: {
    ...process.env,
    ...publicConfig,
    PORT: "3217",
    DATABASE_URL: "postgresql://build:build@127.0.0.1:9/build",
    CLERK_SECRET_KEY: "sk_test_build_only_placeholder",
    CLERK_WEBHOOK_SECRET: "whsec_build_only_placeholder",
  },
});
let output = "";
server.stdout.on("data", (data) => { output += data; });
server.stderr.on("data", (data) => { output += data; });
const stopped = once(server, "exit");
const base = "http://127.0.0.1:3217";
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error(output);
    try {
      const response = await fetch(`${base}/favicon.ico`, { signal: AbortSignal.timeout(1000) });
      if (response.ok) { ready = true; break; }
    } catch { /* Wait for startup. */ }
    await setTimeout(500);
  }
  assert.ok(ready, `Standalone server did not become ready.\n${output}`);
  function findAsset(directory) {
    for (const item of readdirSync(directory, { withFileTypes: true })) {
      const file = join(directory, item.name);
      if (item.isDirectory()) { const result = findAsset(file); if (result) return result; }
      else if (/\.(?:js|css)$/.test(item.name)) return file;
    }
  }
  const staticRoot = join(temporary, "release/.next/static");
  const asset = findAsset(staticRoot);
  assert.ok(asset, "No compiled JS/CSS asset found.");
  for (const path of ["/contact", "/bn/contact", "/consultation", `/_next/static/${relative(staticRoot, asset).split("\\").join("/")}`]) {
    const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, `${path} failed.\n${output}`);
  }
  if (process.env.GITHUB_SHA) {
    const response = await fetch(`${base}/cpanel-release.csv`, {
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200, "The release marker must be public.");
    assert.equal((await response.text()).trim(), process.env.GITHUB_SHA);
  }
  // An unsupported content type stops here before any lead, DB, or email work.
  const consultationOrigins = [
    ["https://studyabroadconsultantbd.com", 415],
    ["https://www.studyabroadconsultantbd.com", 415],
    ["https://example.org", 403],
    [null, 403],
  ];
  for (const [origin, status] of consultationOrigins) {
    const headers = new Headers({ "content-type": "text/plain" });
    if (origin) headers.set("origin", origin);
    const response = await fetch(`${base}/api/consultation`, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, status, `Consultation origin ${origin ?? "(missing)"} returned an unexpected status: ${await response.text()}\n${output}`);
  }
  console.log("Isolated package passed: startup, public pages, static assets, and consultation origin checks.");
} finally {
  if (server.exitCode === null) server.kill("SIGTERM");
  await stopped;
  rmSync(temporary, { recursive: true, force: true });
}
