// Read only public programme fields. Never reads applications/users or writes SQL.
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { mkdir, writeFile } from "node:fs/promises";
config({ path: ".env.local", quiet: true });
const sql = neon(process.env.DATABASE_URL);
try {
  const rows = await sql`SELECT id, university_name AS "universityName", country, level, field,
    tuition_amount AS "tuitionAmount", tuition_currency AS "tuitionCurrency",
    intake_months AS "intakeMonths", requirements, scholarship_info AS "scholarshipInfo",
    is_published AS "isPublished" FROM programs WHERE is_published = true ORDER BY country, university_name, field`;
  await mkdir("node_modules/.cache/phase2", { recursive: true });
  await writeFile("node_modules/.cache/phase2/published-database.json", JSON.stringify(rows, null, 2));
  console.log(JSON.stringify({ mode: "SELECT only", publishedProgrammes: rows.length, byCountry: Object.fromEntries([...new Set(rows.map((r) => r.country))].map((country) => [country, rows.filter((r) => r.country === country).length])) }));
} catch {
  console.error("Read-only public programme snapshot failed; connection details withheld.");
  process.exitCode = 1;
}
