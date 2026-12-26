#!/usr/bin/env bash
set -euo pipefail
source scripts/cpanel-ssh.sh
ssh "${options[@]}" -p "$CPANEL_PORT" "$target" bash -s -- "$CPANEL_APP_DIR" "$SITE_URL" "$CPANEL_HOST" <<'HOST'
set -euo pipefail
app=$1
site=$2
ip=$3
site_host=${site#https://}
curl --silent --show-error --fail --http1.1 --max-time 15 --resolve "$site_host:443:$ip" \
  -o /dev/null "$site/consultation"
cd -- "$app/release"
node_bin="$(dirname "$app")/nodevenv/$(basename "$app")/24/bin/node"
APP_ROOT="$app" "$node_bin" --input-type=module <<'NODE'
import { readdirSync, readFileSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";

const keys = [
  "CLERK_SECRET_KEY", "DATABASE_URL", "BREVO_API_KEY", "RESEND_API_KEY",
  "EMAIL_FROM", "NEXT_PUBLIC_APP_URL", "INNGEST_EVENT_KEY", "INNGEST_SIGNING_KEY",
];
const release = realpathSync(".");
const uid = process.getuid();
let settings;
for (const pid of readdirSync("/proc").filter((name) => /^\d+$/.test(name))) {
  if (Number(pid) === process.pid) continue;
  try {
    if (statSync("/proc/" + pid).uid !== uid ||
        readlinkSync("/proc/" + pid + "/cwd") !== release ||
        !/\/node(?: \(deleted\))?$/.test(readlinkSync("/proc/" + pid + "/exe"))) continue;
    const lines = readFileSync("/proc/" + pid + "/environ", "utf8").split("\0");
    const values = Object.fromEntries(keys.map((key) => [
      key,
      lines.find((line) => line.startsWith(key + "="))?.slice(key.length + 1)?.trim() ?? "",
    ]));
    if (values.CLERK_SECRET_KEY || values.DATABASE_URL) {
      settings = values;
      break;
    }
  } catch {
    // Processes can exit before inspection and proc files may be restricted.
  }
}
if (!settings) {
  const selector = spawnSync("cloudlinux-selector", ["get", "--json", "--interpreter", "nodejs"], {
    encoding: "utf8", timeout: 8000, stdio: ["ignore", "pipe", "ignore"],
  });
  try {
    const data = JSON.parse(selector.stdout);
    const app = process.env.APP_ROOT;
    const short = app.split("/").at(-1);
    function findConfig(node) {
      if (!node || typeof node !== "object") return undefined;
      const configuredPath = node.app_root ?? node.appRoot ?? node.root;
      if (configuredPath === app || configuredPath === short) return node;
      if (node[app] || node[short]) return node[app] ?? node[short];
      for (const item of Object.values(node)) {
        const match = findConfig(item);
        if (match) return match;
      }
    }
    const config = findConfig(data);
    let env = config?.env_vars ?? config?.environment_variables ?? config?.environment;
    if (typeof env === "string") env = JSON.parse(env);
    if (env && typeof env === "object") {
      settings = Object.fromEntries(keys.map((key) => [key, String(env[key] ?? "").trim()]));
    }
  } catch {
    // Provider-side configuration may be inaccessible from jailed shell.
  }
}
if (!settings) {
  console.log("Runtime configuration was not accessible from this shell.");
  process.exit(0);
}
const flag = (key) => Boolean(settings[key]);
console.log("Configured variable names:", JSON.stringify(Object.fromEntries(
  keys.filter((key) => key !== "CLERK_SECRET_KEY").map((key) => [key, flag(key)]),
)));
if (settings.DATABASE_URL) {
  try {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(settings.DATABASE_URL);
    const summary = await sql.query([
      "WITH recent AS (SELECT id, created_at FROM leads WHERE source = 'consultation'",
      "AND created_at > now() - interval '48 hours' ORDER BY created_at DESC LIMIT 10),",
      "staff_email AS (SELECT o.status, o.error, o.next_attempt_at, o.provider_id",
      "FROM recent r LEFT JOIN assessment_outbox o ON o.lead_id = r.id AND o.channel = 'email')",
      "SELECT COALESCE(status, 'no_job') AS status, count(*)::int AS jobs,",
      "count(*) FILTER (WHERE provider_id IS NOT NULL)::int AS accepted_ids,",
      "count(*) FILTER (WHERE next_attempt_at <= now() AND status IN ('pending','retry','configuration_required'))::int AS due,",
      "CASE WHEN error LIKE 'Configure BREVO%' THEN 'missing_email_settings'",
      "WHEN error LIKE 'Configure HTTPS%' THEN 'missing_site_url'",
      "WHEN error LIKE 'Provider request failed%' THEN 'provider_failed'",
      "WHEN error LIKE 'Worker interrupted%' THEN 'worker_interrupted' ELSE NULL END AS issue",
      "FROM staff_email GROUP BY status, issue ORDER BY status, issue",
    ].join(" "), []);
    console.log("Recent staff email jobs:", JSON.stringify(summary));
  } catch (error) {
    const code = typeof error?.code === "string" && /^[A-Z0-9_]{2,24}$/.test(error.code) ? error.code : "unavailable";
    console.log("Read-only email outbox summary could not be retrieved:", code);
  }
}
if (settings.BREVO_API_KEY) {
  try {
    const response = await fetch("https://api.brevo.com/v3/senders", {
      headers: { "api-key": settings.BREVO_API_KEY, accept: "application/json" },
      signal: AbortSignal.timeout(12000),
    });
    const body = await response.json().catch(() => ({}));
    const email = (settings.EMAIL_FROM.match(/<([^<>]+)>/)?.[1] ?? settings.EMAIL_FROM).toLowerCase();
    const sender = response.ok && Array.isArray(body.senders)
      ? body.senders.find((candidate) => candidate.email?.toLowerCase() === email)
      : null;
    const isIpIssue = /(?:unrecogni[sz]ed IP|unknown IP|IP address.{0,60}(?:not authorized|blocked|not allowed)|(?:blocked|unauthorized|not authorized).{0,50}\bIP\b)/i.test(String(body.message ?? ""));
    console.log("Brevo sender lookup:", JSON.stringify({
      status: response.status,
      authorizedIpRequired: !response.ok && isIpIssue,
      blockedIp: !response.ok && isIpIssue
        ? String(body.message ?? "").match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/)?.[0] ?? null
        : null,
      sender: response.ok ? (sender ? (sender.active ? "active" : "inactive") : "missing") : "unconfirmed",
    }));
  } catch {
    console.log("Brevo sender lookup failed to connect.");
  }
}
NODE
HOST
