import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";

if (process.platform !== "linux" || Number(process.versions.node.split(".")[0]) !== 24) {
  throw new Error("Package a Linux build made with Node.js 24.");
}
const destination = resolve(".deployment/cpanel");
if (existsSync(destination)) throw new Error("Use a fresh .deployment/cpanel directory.");
const forbidden = (name) =>
  /^\.env(?:\.|$)/i.test(name) ||
  /^(?:\.git|\.aws|\.ssh|\.npmrc|\.netrc|\.yarnrc(?:\.yml)?|credentials(?:\.json)?|secrets?(?:\.json)?|seeder_info\.txt)$/i.test(name) ||
  /\.(?:pem|key|p12|pfx)$/i.test(name);
const filter = (source) => !forbidden(basename(source));

for (const source of [".next/standalone/server.js", ".next/static", "public"]) {
  if (!existsSync(source)) throw new Error(`Required build output missing: ${source}`);
}
mkdirSync(destination, { recursive: true });
cpSync(".next/standalone", join(destination, "release"), { recursive: true, dereference: true, filter });
cpSync("public", join(destination, "release/public"), { recursive: true, dereference: true, filter });
cpSync(".next/static", join(destination, "release/.next/static"), { recursive: true, dereference: true, filter });
cpSync("app.js", join(destination, "app.js"));

let count = 0;
function verify(directory) {
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, item.name);
    if (forbidden(item.name)) throw new Error(`Sensitive path in package: ${relative(destination, file)}`);
    if (item.isSymbolicLink()) throw new Error(`Unexpected symlink: ${file}`);
    if (item.isDirectory()) verify(file);
    else {
      count++;
      // Private credentials must never be embedded in compiled output either.
      if (statSync(file).size < 32 * 1024 * 1024) {
        const content = readFileSync(file, "utf8");
        if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\r?\n[A-Za-z0-9+/=]{32,}|\bsk_live_[A-Za-z0-9]{20,}|\bAKIA[A-Z0-9]{16}\b/.test(content)) {
          throw new Error(`Possible private credential in ${relative(destination, file)}`);
        }
      }
    }
  }
}
verify(destination);
console.log(`Prepared ${count} files in ${destination}; app.js loads release/server.js.`);

