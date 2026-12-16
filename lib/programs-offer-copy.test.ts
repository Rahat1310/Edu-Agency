import assert from "node:assert/strict";
import { test } from "node:test";
import offers from "./china-2027/offers.json";
import catalogue from "./malaysia/catalogue.json";
import type { ChinaOffer } from "./china-2027/types";
import type { MalaysiaSchedule } from "./malaysia/types";
import {
  studentChinaOffer,
  studentMalaysiaSchedule,
  studentOfferLines,
  studentOfferText,
} from "./programs-offer-copy";

const internalCopy =
  /\b(source|printed|supplied|unconfirmed|unclear|reconcil\w*|infer\w*|preserv\w*|retain\w*|unknown)\b|to be confirmed|requires confirmation|confirm.*(?:with|by) the (?:university|institution|school)/i;

function checkPublicText(value: unknown): void {
  if (typeof value === "string") assert.doesNotMatch(value, internalCopy);
  else if (Array.isArray(value)) value.forEach(checkPublicText);
  else if (value && typeof value === "object")
    Object.values(value).forEach(checkPublicText);
}

test("China public copy removes review notes without changing catalogue facts or eligibility", () => {
  const before = JSON.stringify(offers);
  for (const original of offers) {
    const view = studentChinaOffer(original as ChinaOffer);
    checkPublicText([
      view.intake,
      view.language,
      view.duration,
      view.progressionStart,
      view.tuition.display,
      view.fees,
      view.scholarship,
      view.majors,
      view.requirements,
      view.documents,
      view.notes,
      view.programTerms,
      view.deadlines,
    ]);
    assert.equal(view.eligibility, original.eligibility);
    assert.equal(view.tuition.amount, original.tuition.amount);
    assert.deepEqual(view.entryIntakes, original.entryIntakes);
    assert.deepEqual(
      view.deadlines.map((d) => d.date),
      original.deadlines.map((d) => d.date),
    );
  }
  assert.equal(JSON.stringify(offers), before);
});

test("Malaysia public copy omits import commentary and preserves fee periods and audiences", () => {
  const before = JSON.stringify(catalogue);
  for (const original of catalogue.schedules) {
    const view = studentMalaysiaSchedule(original as MalaysiaSchedule);
    checkPublicText([
      view.label,
      view.period,
      view.audience,
      view.tables,
      view.terms,
    ]);
    assert.equal(view.status, original.status);
    assert.deepEqual(view.refs, original.refs);
  }
  for (const original of [...catalogue.programmes, ...catalogue.institutions]) {
    checkPublicText(studentOfferLines(original.notes));
  }
  assert.equal(JSON.stringify(catalogue), before);
});

test("conflicting fee tables are replaced by team guidance, while clear tables retain their amounts", () => {
  const conflicting = catalogue.schedules.find((s) =>
    s.terms.some((t) =>
      t.includes("Printed totals and yearly payments can conflict"),
    ),
  )!;
  const view = studentMalaysiaSchedule(conflicting as MalaysiaSchedule);
  assert.ok(conflicting.tables.length > 0);
  assert.deepEqual(view.tables, []);
  assert.ok(view.terms.some((t) => /our team.*fee breakdown/i.test(t)));
  const clear = catalogue.schedules.find(
    (s) =>
      s.tables.length > 0 &&
      studentMalaysiaSchedule(s as MalaysiaSchedule).tables.length > 0,
  )!;
  const clearView = studentMalaysiaSchedule(clear as MalaysiaSchedule);
  const amounts = (s: MalaysiaSchedule) =>
    s.tables
      .flatMap((t) => t.rows.flat())
      .filter((cell) => /^[\d,.]+$/.test(cell));
  assert.deepEqual(amounts(clearView), amounts(clear as MalaysiaSchedule));
});

test("uncertain prices direct students to the agency and are never turned into a quoted price", () => {
  assert.equal(
    studentOfferText("CNY 180,000 / year is quoted; verify before budgeting"),
    "Contact our team for engineering tuition fees",
  );
  assert.equal(
    studentOfferText("CNY 9,400 / semester — confirm final tuition"),
    "Confirm semester tuition with our team",
  );
  assert.equal(
    studentOfferText(
      "Academic threshold is unclear; confirm the required transcript result.",
    ),
    "Our team can check your transcript against the course’s academic requirements.",
  );
});
