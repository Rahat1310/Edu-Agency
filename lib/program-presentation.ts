import type { Locale } from "@/lib/i18n/config";
import type { ChinaOffer } from "@/lib/china-2027/types";

export function publishedFee(
  amount: string | null | undefined,
  currency: string,
  locale: Locale,
  period?: string,
) {
  if (
    amount == null ||
    amount.trim() === "" ||
    !Number.isFinite(Number(amount))
  )
    return locale === "bn" ? "প্রকাশিত নয়" : "Not published";
  const fee = `${currency} ${new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-GB", { maximumFractionDigits: 2 }).format(Number(amount))}`;
  return `${fee} · ${period || (locale === "bn" ? "ফি-এর মেয়াদ প্রকাশিত নয়" : "Fee period not published")}`;
}

/** Only an explicit application deadline changes application status. */
export function chinaApplicationStatus(offer: ChinaOffer, now = new Date()) {
  const deadline = offer.deadlines.find(
    (item) => /^application deadline$/i.test(item.label) && item.date,
  )?.date;
  if (deadline) {
    // Date-only source deadlines have no published cutoff hour. Mark passed
    // after that calendar day everywhere, without inventing an exact deadline.
    const remaining = Date.parse(`${deadline}T23:59:59-12:00`) - now.getTime();
    if (remaining < 0) return "passed";
    return remaining <= 7 * 86400000 ? "closing" : "upcoming";
  }
  return offer.intakeStatus === "rolling" ? "rolling" : "confirm";
}

export function applicationStatusText(
  status: ReturnType<typeof chinaApplicationStatus>,
  locale: Locale,
) {
  const labels = {
    passed: ["Deadline passed", "আবেদনের সময়সীমা পেরিয়েছে"],
    closing: [
      "Closing soon · published deadline",
      "প্রকাশিত সময়সীমা শীঘ্রই শেষ",
    ],
    upcoming: [
      "Upcoming intake · check application opening",
      "আসন্ন ইনটেক · আবেদন শুরুর তারিখ জেনে নিন",
    ],
    rolling: ["Rolling admission", "সারা বছর ভর্তি"],
    confirm: [
      "Application dates to be confirmed",
      "আবেদনের তারিখ নিশ্চিত করুন",
    ],
  } as const;
  return labels[status][locale === "bn" ? 1 : 0];
}

export function chinaProgrammeType(offer: ChinaOffer) {
  if (/language.*(?:pre-master|master pathway)/i.test(offer.title))
    return "language_master";
  if (/language.*(?:bachelor|mbbs)/i.test(offer.title))
    return "language_bachelor";
  if (offer.level === "foundation_bachelor") return "foundation_bachelor";
  if (offer.level === "foundation") return "foundation";
  if (offer.level === "language") return "language";
  return `direct_${offer.level}`;
}

export const programmeTypeLabels: Record<string, [string, string]> = {
  language: ["Chinese language", "চীনা ভাষা"],
  foundation: ["Foundation", "ফাউন্ডেশন"],
  foundation_bachelor: [
    "Foundation + bachelor's pathway",
    "ফাউন্ডেশন + স্নাতকের পথ",
  ],
  language_bachelor: ["Language + bachelor's pathway", "ভাষা + স্নাতকের পথ"],
  language_master: ["Language + master's pathway", "ভাষা + মাস্টার্সের পথ"],
  direct_bachelor: ["Direct bachelor's", "সরাসরি স্নাতক"],
  direct_master: ["Direct master's", "সরাসরি মাস্টার্স"],
  direct_phd: ["PhD", "পিএইচডি"],
};

/** Recognise only unambiguous statements in the reviewed entry requirements.
 * Progression requirements are separate; silence always remains unknown.
 */
export function chinaCscaStatus(
  offer: ChinaOffer,
): "required" | "not_required" | "unknown" {
  const requirements = offer.requirements.join(" ");
  if (
    /CSCA is not required to enter this foundation course/i.test(requirements)
  )
    return "not_required";
  if (/\bNo CSCA(?: required)?[.;]/i.test(requirements)) return "not_required";
  if (
    offer.level === "language" ||
    offer.level === "foundation" ||
    offer.level === "foundation_bachelor"
  )
    return "unknown";
  if (
    /CSCA (?:score |transcript |certificate )?(?:required|mandatory)|CSCA Mathematics required/i.test(
      requirements,
    )
  )
    return "required";
  return "unknown";
}

export function chinaIeltsWaiver(offer: ChinaOffer) {
  return offer.requirements.some((line) =>
    /or a prior degree taught entirely in English/i.test(line),
  );
}
