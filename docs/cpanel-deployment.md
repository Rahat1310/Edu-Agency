# cPanel Passenger deployment

The build-only workflow `.github/workflows/cpanel-standalone.yml` uses Ubuntu
22.04 (Linux x64) and Node.js 24. It never connects to cPanel, runs migrations,
or publishes the site. Download its `cpanel-standalone-node24-linux` artifact;
GitHub provides a ZIP whose root contains `app.js` and `release/` directly.

```text
app.js
release/
  server.js
  package.json
  node_modules/
  public/
  .next/
    static/
    ...
```

Extract the ZIP, including hidden directories, into the cPanel application root.
Select Node.js 24, production mode, the intended application URL, and startup
file `app.js`. Passenger runs that file, which loads `release/server.js`.
The Linux runtime dependencies are included; no npm install or build is needed
on the hosting account. The host must support Linux x64/glibc and Node.js 24.
Restart the application after extracting a new release or changing settings.

Set `NODE_ENV=production`, `DATABASE_URL`, `CLERK_SECRET_KEY`,
`CLERK_WEBHOOK_SECRET`, and the matching `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
in cPanel's application environment settings. Set `NEXT_PUBLIC_APP_URL` to the
public HTTPS origin. Configure any integrations used by the application as
listed in `docs/env-guide.md`. Environment files and private credentials are
excluded from the ZIP. Only dummy server credentials are used during CI;
database content is rendered/revalidated when the deployed app has its real DB.

Public browser settings come from `deployment/cpanel-public.json` and are
embedded by Next.js during the build. The initial configuration retains the
existing local Clerk **test** publishable key. To use production Clerk or
change public settings, update this JSON and rebuild; cPanel environment
changes alone cannot replace values already embedded in browser assets.

To rebuild, push an update to the build branch or re-run the existing Actions
run. Once the workflow is on the default branch, you can also use
**Actions → cPanel standalone build → Run workflow**.
Locally on Linux with Node.js 24: start with a clean checkout without `.env*`
files, run `npm ci`, `node scripts/build-cpanel.mjs`, then
`node scripts/package-cpanel.mjs` and `node scripts/smoke-cpanel.mjs`.
ZIP the contents of `.deployment/cpanel/`, preserving `.next/`.
