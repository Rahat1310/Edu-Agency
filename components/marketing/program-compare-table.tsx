import type { ReactNode } from "react";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { MarketingEmptyState } from "@/components/marketing/empty-state";
import type { Locale } from "@/lib/i18n/config";
import { localizedHref } from "@/lib/i18n/paths";
import type { Dictionary } from "@/lib/i18n/types";
import { publicProgramsHref } from "@/lib/programs-href";
import { compareProgramsHref } from "@/lib/programs-compare";
import { safeProgramReturn, programDetailHref } from "@/lib/program-navigation";
import { publishedFee } from "@/lib/program-presentation";
import { programCountryText, programLevelText } from "@/lib/programs-directory";
import { malaysiaLevelLabel } from "@/lib/malaysia/copy";
import type { PublicProgramDetail } from "@/lib/programs-public";
type ProgramCompareTableProps = {
  locale: Locale;
  dict: Dictionary;
  programs: PublicProgramDetail[];
  requestedCount: number;
  returnTo?: string;
};
export function ProgramCompareTable({
  locale,
  dict,
  programs,
  requestedCount,
  returnTo,
}: ProgramCompareTableProps) {
  const copy = dict.programs.compare;
  const visiblePrograms = programs;
  return (
    <section className="py-10 sm:py-16">
      <PageShell>
        <Link
          href={
            returnTo
              ? safeProgramReturn(returnTo, locale)
              : programs.length > 0
                ? publicProgramsHref(locale, {
                    ids: programs.map((program) => program.id),
                  })
                : localizedHref("/programs", locale)
          }
          className="focus-ring mt-4 inline-flex min-h-11 items-center rounded-md text-sm font-bold text-[var(--brand-blue)]"
        >
          {copy.back}
        </Link>
        <p className="font-utility mt-6 text-[0.68rem] font-semibold tracking-[0.16em] text-[var(--brand-green)] uppercase">
          {dict.programs.eyebrow}
        </p>
        <h1 className="font-display mt-4 max-w-3xl text-4xl font-bold tracking-[-0.045em] text-[var(--brand-navy)] sm:text-5xl">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-[var(--brand-ink)]/80">
          {copy.lede}
        </p>

        {visiblePrograms.length === 0 ? (
          <MarketingEmptyState
            className="mt-10"
            title={copy.emptyTitle}
            body={requestedCount > 0 ? copy.missing : copy.empty}
            action={
              <Link
                href={localizedHref("/programs", locale)}
                className="focus-ring inline-flex min-h-11 items-center rounded-full bg-[var(--brand-navy)] px-5 text-sm font-bold text-white hover:bg-[var(--brand-blue)]"
              >
                {copy.back}
              </Link>
            }
          />
        ) : (
          <CompareTable
            locale={locale}
            dict={dict}
            copy={copy}
            programs={visiblePrograms}
            requestedCount={requestedCount}
            returnTo={returnTo}
          />
        )}
      </PageShell>
    </section>
  );
}
function CompareTable({
  locale,
  dict,
  copy,
  programs,
  requestedCount,
  returnTo,
}: {
  locale: Locale;
  dict: Dictionary;
  copy: Dictionary["programs"]["compare"];
  programs: PublicProgramDetail[];
  requestedCount: number;
  returnTo?: string;
}) {
  const rows: {
    key: string;
    label: string;
    values: ReactNode[];
  }[] = [
    {
      key: "university",
      label: copy.university,
      values: programs.map((program) => program.universityName),
    },
    {
      key: "country",
      label: dict.programs.countryLabel,
      values: programs.map((program) =>
        programCountryText(program.country, locale),
      ),
    },
    {
      key: "level",
      label: dict.programs.levelLabel,
      values: programs.map((program) =>
        program.catalogueLevel
          ? malaysiaLevelLabel(program.catalogueLevel, locale)
          : programLevelText(program.level, locale),
      ),
    },
    {
      key: "field",
      label: dict.programs.fieldLabel,
      values: programs.map((program) => program.field),
    },
    {
      key: "tuition",
      label: programs.some((p) => p.country === "malaysia")
        ? locale === "bn"
          ? "প্রকাশিত ফি ও ভিত্তি"
          : "Published fees & basis"
        : dict.programs.tuitionLabel,
      values: programs.map((program) =>
        program.tuitionDisplay ? (
          <span key={program.id} className="font-semibold">
            {program.comparisonFeeDisplay ?? program.tuitionDisplay}
          </span>
        ) : (
          <span key={program.id}>
            {publishedFee(
              program.tuitionAmount,
              program.tuitionCurrency,
              locale,
              program.tuitionPeriod ?? undefined,
            )}
          </span>
        ),
      ),
    },
    {
      key: "intake",
      label: dict.programs.intakeLabel,
      values: programs.map((program) => {
        const intake = program.intakeMonths?.filter(Boolean) ?? [];
        return intake.length > 0 ? intake.join(", ") : copy.emptyCell;
      }),
    },
    {
      key: "requirements",
      label: dict.programs.requirementsLabel,
      values: programs.map(
        (program) => program.requirements?.trim() || copy.emptyCell,
      ),
    },
    {
      key: "scholarship",
      label: dict.programs.scholarshipLabel,
      values: programs.map(
        (program) => program.scholarshipInfo?.trim() || copy.emptyCell,
      ),
    },
    ...[
      {
        key: "city",
        label: locale === "bn" ? "শহর / ক্যাম্পাস" : "City / campus",
        values: programs.map((p) => p.city || copy.emptyCell),
      },
      {
        key: "duration",
        label: locale === "bn" ? "মেয়াদ" : "Duration",
        values: programs.map((p) => p.duration || copy.emptyCell),
      },
      {
        key: "language",
        label: locale === "bn" ? "পড়ার মাধ্যম" : "Teaching language",
        values: programs.map((p) => p.language || copy.emptyCell),
      },
      {
        key: "basis",
        label: locale === "bn" ? "ফি-এর ভিত্তি" : "Fee basis",
        values: programs.map((p) =>
          p.tuitionBasis === "original"
            ? locale === "bn"
              ? "মূল টিউশন"
              : "Original tuition"
            : p.tuitionBasis === "after-scholarship"
              ? locale === "bn"
                ? "স্কলারশিপের পর"
                : "After scholarship; award terms apply"
              : p.tuitionBasis === "combined"
                ? locale === "bn"
                  ? "সম্মিলিত প্যাকেজ"
                  : "Combined package"
                : copy.emptyCell,
        ),
      },
      {
        key: "afterScholarship",
        label:
          locale === "bn"
            ? "স্কলারশিপের পরের টিউশন"
            : "Tuition after scholarship",
        values: programs.map((p) =>
          p.tuitionBasis === "after-scholarship"
            ? p.tuitionDisplay || copy.emptyCell
            : copy.emptyCell,
        ),
      },
      {
        key: "accommodation",
        label: locale === "bn" ? "আবাসন" : "Accommodation",
        values: programs.map((p) => p.accommodation || copy.emptyCell),
      },
      {
        key: "deadline",
        label: locale === "bn" ? "আবেদনের শেষ তারিখ" : "Application deadline",
        values: programs.map((p) => p.applicationDeadline || copy.emptyCell),
      },
      {
        key: "ielts",
        label:
          locale === "bn"
            ? "IELTS / ইংরেজির শর্ত"
            : "IELTS / English requirements",
        values: programs.map((p) => p.ieltsRequirements || copy.emptyCell),
      },
      {
        key: "csca",
        label:
          locale === "bn" ? "CSCA · প্রবেশের শর্ত" : "CSCA · entry requirement",
        values: programs.map((p) =>
          p.csca === "required"
            ? locale === "bn"
              ? "প্রয়োজন"
              : "Required"
            : p.csca === "not_required"
              ? locale === "bn"
                ? "প্রবেশের সময় প্রয়োজন নেই"
                : "Not required for entry; progression may differ"
              : copy.emptyCell,
        ),
      },
    ],
  ];
  return (
    <>
      {requestedCount > programs.length ? (
        <p
          role="status"
          className="mt-6 rounded-xl border border-[var(--brand-amber)]/40 bg-[#fff6e4] px-4 py-3 text-sm text-[var(--brand-navy)]"
        >
          {copy.missing}
        </p>
      ) : null}
      {programs.some((program) => program.country === "china") && (
        <p className="mt-6 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm leading-6 text-slate-700">
          {locale === "bn"
            ? "প্রতিটি অফারের ফি কোন মেয়াদের ও কী অন্তর্ভুক্ত তা তুলনা করুন। কোর্স, স্কলারশিপ ও আবেদনের শেষ তারিখ আমাদের টিমের কাছ থেকে জেনে নিন।"
            : "Compare the fee period and coverage for each offer. Our team can help you check course details, scholarship terms and application deadlines."}
        </p>
      )}

      <div
        tabIndex={0}
        role="region"
        aria-label={copy.tableRegion}
        className="focus-ring mt-10 overflow-x-auto rounded-2xl border border-[var(--border)] bg-white"
      >
        <table className="w-full min-w-[40rem] text-sm">
          <caption className="sr-only">{copy.title}</caption>
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--brand-sky)]">
              <th
                scope="col"
                className="font-utility w-40 px-4 py-3 text-left text-[0.68rem] tracking-[0.08em] text-[var(--muted-foreground)] uppercase"
              >
                {copy.attribute}
              </th>
              {programs.map((program) => {
                const remaining = programs
                  .filter((item) => item.id !== program.id)
                  .map((item) => item.id);
                return (
                  <th
                    key={program.id}
                    scope="col"
                    className="min-w-52 px-4 py-3 text-left align-top"
                  >
                    <Link
                      href={programDetailHref(locale, program.id, returnTo)}
                      className="focus-ring font-display text-base font-bold tracking-[-0.03em] text-[var(--brand-navy)] hover:text-[var(--brand-blue)]"
                    >
                      {program.universityName}
                    </Link>
                    <Link
                      href={
                        remaining.length > 0
                          ? compareProgramsHref(locale, remaining, returnTo)
                          : localizedHref("/programs", locale)
                      }
                      className="focus-ring mt-2 inline-flex min-h-11 items-center text-xs font-bold text-[var(--brand-blue)]"
                    >
                      {copy.remove}
                    </Link>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-[var(--border)]">
                <th
                  scope="row"
                  className="px-4 py-3 text-left align-top font-bold text-[var(--brand-navy)]"
                >
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={`${row.key}-${programs[index]?.id ?? index}`}
                    className="px-4 py-3 align-top leading-6 whitespace-pre-wrap text-[var(--brand-ink)]"
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
