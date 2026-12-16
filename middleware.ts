import { clerkMiddleware } from "@clerk/nextjs/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { applySecurityHeaders } from "@/lib/security-headers";

const PUBLIC_EXACT_ROUTES = new Set([
  "/",
  "/en",
  "/bn",
  "/sitemap.xml",
  "/robots.txt",
  "/data/globe-destinations.geojson",
]);

const PUBLIC_PREFIXES = [
  "/en",
  "/bn",
  "/destinations",
  "/programs",
  "/about",
  "/contact",
  "/consultation",
  "/privacy",
  "/eligibility-quiz",
  "/cost-calculator",
  "/success-stories",
  "/sign-in",
  "/sign-up",
  "/api/webhooks",
  "/api/leads",
  "/api/consultation",
  "/api/eligibility-quiz",
  "/api/chat",
  "/api/inngest",
] as const;

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_EXACT_ROUTES.has(pathname)) {
    return true;
  }

  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

const runClerk = clerkMiddleware(async (auth, request) => {
  // Clerk's default protection rewrites unauthenticated RSC/prefetch requests
  // to a deliberately missing route. Next can cache that result and show a
  // 404 when a user later clicks a protected page. Redirect page reads
  // explicitly, while retaining Clerk's API and Server Action protection.
  const isPageRead =
    (request.method === "GET" || request.method === "HEAD") &&
    !/^\/(?:api|trpc|__clerk)(?:\/|$)/.test(request.nextUrl.pathname);

  if (isPageRead) {
    const session = await auth();
    if (!session.isAuthenticated) {
      const returnTo = new URL(request.url);
      returnTo.searchParams.delete("_rsc");
      return session.redirectToSignIn({ returnBackUrl: returnTo.toString() });
    }
  }

  await auth.protect();
});

export default async function middleware(
  request: NextRequest,
  event: NextFetchEvent,
) {
  const { pathname } = request.nextUrl;

  let response: Response = NextResponse.next();

  if (!isPublicRoute(pathname)) {
    try {
      const result = await runClerk(request, event);
      if (result) {
        response = result;
      }
    } catch {
      response = NextResponse.json(
        { error: "Authentication service unavailable" },
        { status: 503 },
      );
    }
  }

  applySecurityHeaders(response);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
