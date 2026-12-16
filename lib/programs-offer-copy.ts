import copy from "./programs-offer-copy.json";
import type { ChinaOffer } from "@/lib/china-2027/types";
import type { MalaysiaSchedule } from "@/lib/malaysia/types";

const studentCopy: Record<string, string> = copy;

// Keep catalogue facts and import notes intact. Public pages use reviewed copy
// so students see useful course details rather than source reconciliation notes.
export function studentOfferText(text: string): string {
  return (
    studentCopy[text] ??
    text
      .replace(/ — printed row \d+\b/gi, "")
      .replace(
        / — see source scope and reconciliation note/gi,
        " — ask our team for a breakdown",
      )
      .replace(/Printed number of semesters:/gi, "Semesters:")
      .replace(/\bprinted note:\s*/gi, "")
      .replace(/\bas printed\b/gi, "")
      .replace(/\bprinted\s+/gi, "")
      .replace(/\bsource\s+/gi, "")
      .replace(/\s+([.;,])/g, "$1")
      .trim()
  );
}

export function studentOfferLines(lines: string[]): string[] {
  return [...new Set(lines.map(studentOfferText).filter(Boolean))];
}

export function studentChinaOffer(offer: ChinaOffer) {
  return {
    ...offer,
    intake: studentOfferText(offer.intake),
    language: studentOfferText(offer.language),
    duration: studentOfferText(offer.duration),
    progressionStart: offer.progressionStart
      ? studentOfferText(offer.progressionStart)
      : offer.progressionStart,
    tuition: {
      ...offer.tuition,
      display: studentOfferText(offer.tuition.display),
    },
    fees: offer.fees.map((fee) => ({
      label: studentOfferText(fee.label),
      value: studentOfferText(fee.value),
    })),
    scholarship: {
      ...offer.scholarship,
      summary: studentOfferText(offer.scholarship.summary),
      details: studentOfferLines(offer.scholarship.details),
    },
    majors: studentOfferLines(offer.majors),
    requirements: studentOfferLines(offer.requirements),
    documents: studentOfferLines(offer.documents),
    notes: studentOfferLines(offer.notes),
    programTerms: offer.programTerms?.map((section) => ({
      heading: studentOfferText(section.heading),
      items: studentOfferLines(section.items),
    })),
    deadlines: offer.deadlines.map((deadline) => ({
      ...deadline,
      display: studentOfferText(deadline.display),
    })),
  };
}

export function studentMalaysiaSchedule(
  schedule: MalaysiaSchedule,
): MalaysiaSchedule {
  // Where an edition contains conflicting totals or award figures, show the
  // contact prompt instead of passing those uncertain amounts on to students.
  const conflictingFees = schedule.terms.some((term) =>
    /(?:totals?.*conflict|amounts differ from.*total|amounts do not add|arithmetic does not establish|header says.+banner says)/i.test(
      term,
    ),
  );
  return {
    ...schedule,
    label: studentOfferText(schedule.label),
    period: studentOfferText(schedule.period),
    audience: studentOfferText(schedule.audience),
    tables: conflictingFees
      ? []
      : schedule.tables.map((table) => ({
          caption: studentOfferText(table.caption),
          headers: table.headers.map(studentOfferText),
          rows: table.rows.map((row) => row.map(studentOfferText)),
        })),
    terms: studentOfferLines(schedule.terms),
  };
}
