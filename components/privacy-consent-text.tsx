import Link from "next/link";
import React from "react";
import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/paths";
import { PRIVACY_CONSENT } from "@/lib/privacy-consent";

export function PrivacyConsentText({ locale }: { locale: Locale }) {
  const copy = PRIVACY_CONSENT[locale];
  return (
    <span>
      {copy.before}
      <Link
        href={localizedHref("/privacy", locale)}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring font-semibold underline underline-offset-2"
      >
        {copy.link}
      </Link>
      {copy.after}
    </span>
  );
}
