"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { safeProgramReturn } from "@/lib/program-navigation";
import { compareProgramsHref, parseCompareIds } from "@/lib/programs-compare";

function Navigation({
  locale,
  programId,
  fallback,
}: {
  locale: Locale;
  programId: string;
  fallback?: string;
}) {
  const search = useSearchParams();
  const returnTo = safeProgramReturn(search.get("returnTo"), locale, fallback);
  const previous = new URL(returnTo, "https://local.invalid");
  const ids = parseCompareIds(previous.searchParams.get("ids") ?? "");
  const selection = ids.includes(programId)
    ? ids
    : [...ids.slice(0, 2), programId];
  return (
    <nav
      aria-label={locale === "bn" ? "অনুসন্ধান ও তুলনা" : "Search and compare"}
      className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 text-sm font-bold text-orange-700"
    >
      <Link
        className="focus-ring inline-flex min-h-11 items-center"
        href={returnTo}
      >
        {locale === "bn"
          ? "← অনুসন্ধানের ফলাফলে ফিরুন"
          : "← Back to search results"}
      </Link>
      <Link
        className="focus-ring inline-flex min-h-11 items-center"
        href={compareProgramsHref(locale, selection, returnTo)}
      >
        {locale === "bn" ? "প্রোগ্রাম তুলনা করুন" : "Compare programmes"}
      </Link>
    </nav>
  );
}

export function ProgramReturnNavigation(props: {
  locale: Locale;
  programId: string;
  fallback?: string;
}) {
  return (
    <Suspense fallback={null}>
      <Navigation {...props} />
    </Suspense>
  );
}
