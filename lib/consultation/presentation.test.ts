import assert from "node:assert/strict";
import { test } from "node:test";
import { buildAssessmentSections, formatAssessmentDate } from "./presentation";
import { buildStaffAssessmentEmail } from "./staff-email";
import type { StoredAssessment } from "./schema";

const assessment: StoredAssessment = {
  name: "Test Student",
  dob: "2000-01-02",
  age: "",
  phone: "+8801712345678",
  whatsapp: "",
  email: "",
  location: "Dhaka",
  passport: "Yes",
  sscGrade: "4.5",
  sscYear: "2017",
  hscStatus: "Completed",
  hscGrade: "4",
  hscYear: "2019",
  bachelorGrade: "3",
  bachelorYear: "2024",
  institution: "",
  lastDegree: "mastrs",
  lastSubject: "ai",
  previousDegreeResult: "",
  previousDegreeYear: "",
  studyGap: "No",
  gapDuration: "",
  gapExplanation: "",
  country: "China",
  degree: "Master's",
  subject: "ai",
  intake: "2027-09",
  intakeUnsure: true,
  languages: [{ test: "Not Taken", score: "" }],
  hskLevel: "",
  hskScore: "",
  publications: "Yes",
  publicationCount: "3",
  publicationDetails: "",
  recommendations: "Available",
  supportingDocuments: ["Other supporting documents", "Research paper"],
  otherInformation: "",
  consent: true,
  attribution: { source: "", medium: "", campaign: "", term: "", content: "" },
  assignedCounselor: {
    fullName: "Test Counsellor",
    title: "Senior Student Counsellor",
    phone: "+8801712345678",
    whatsapp: "+8801712345678",
  },
};
const details = {
  assessment,
  source: "consultation",
  consentVersion: "assessment-contact-v1",
  consentAt: "2026-11-08T09:10:59.450Z",
};

test("assessment details show readable labels and lists without raw JSON or empty fields", () => {
  const sections = buildAssessmentSections(details);
  const rows = sections.flatMap((section) => section.rows);
  const value = (label: string) =>
    rows.find((row) => row.label === label)?.value;
  assert.equal(value("HSC / equivalent result"), "4");
  assert.equal(value("Bachelor’s CGPA / grade"), "3");
  assert.equal(value("Last degree / qualification"), "mastrs");
  assert.equal(value("Preferred intake"), "Not sure yet");
  assert.equal(value("Study gap"), "No study gap");
  assert.deepEqual(value("Language tests"), ["No language test taken"]);
  assert.deepEqual(
    value("Supporting documents available"),
    assessment.supportingDocuments,
  );
  assert.equal(value("Counsellor"), "Test Counsellor");
  assert.equal(value("Submitted through"), "Student assessment form");
  for (const label of [
    "Study gap explanation",
    "Campaign name",
    "HSK level",
    "Postgraduate passing year",
    "University / institution",
  ])
    assert.equal(value(label), undefined);
  assert.ok(!JSON.stringify(sections).includes("[object Object]"));
});

test("dates use Dhaka time and intakes use month names", () => {
  assert.equal(
    formatAssessmentDate(details.consentAt),
    "8 November 2026 at 3:10 pm (Dhaka)",
  );
  assert.equal(
    formatAssessmentDate("2026-11-08T21:30:00Z"),
    "9 November 2026 at 3:30 am (Dhaka)",
  );
  assert.equal(formatAssessmentDate(null), "Not recorded");
  assert.equal(formatAssessmentDate("invalid"), "Not recorded");
  const rows = buildAssessmentSections({
    assessment: {
      ...assessment,
      intakeUnsure: false,
      languages: [
        { test: "IELTS", score: "7" },
        { test: "MOI", score: "Available" },
      ],
    },
  }).flatMap((section) => section.rows);
  assert.equal(
    rows.find((r) => r.label === "Preferred intake")?.value,
    "September 2027",
  );
  assert.deepEqual(rows.find((r) => r.label === "Language tests")?.value, [
    "IELTS: 7",
    "MOI: Available",
  ]);
});

test("new degree levels appear in staff emails with the relevant academic history", () => {
  for (const degree of ["MBBS", "Diploma"] as const) {
    const email = buildStaffAssessmentEmail({
      ...details,
      assessment: {
        ...assessment,
        degree,
        hscStatus: degree === "Diploma" ? "Not Applicable" : "Completed",
        hscGrade: degree === "Diploma" ? "" : "4",
        hscYear: degree === "Diploma" ? "" : "2019",
        bachelorGrade: "",
        bachelorYear: "",
        recommendations: "",
        publications: "",
        publicationCount: "",
      },
      reference: "SAC-TEST",
      submittedAt: details.consentAt,
      privateUrl: "https://studyabroadconsultantbd.com/admin/leads/test",
    });
    assert.ok(email.text.includes(`Intended degree: ${degree}`));
    assert.ok(!email.text.includes("Bachelor’s CGPA / grade"));
    assert.ok(!email.text.includes("Recommendation letters"));
    if (degree === "Diploma") {
      assert.ok(email.text.includes("HSC / equivalent status: Not Applicable"));
      assert.ok(!email.text.includes("Expected HSC passing year"));
    }
  }
});

test("staff email escapes submitted content and includes the private production link", () => {
  const privateUrl =
    "https://studyabroadconsultantbd.com/admin/leads/4716fa50-814c-48f5-b721-d6d499e80b2e";
  const email = buildStaffAssessmentEmail({
    ...details,
    assessment: {
      ...assessment,
      name: '<img src=x onerror="alert(1)">',
      otherInformation: "First line\nSecond line",
      attribution: {
        ...assessment.attribution!,
        campaign: "Scholarships & admissions",
      },
    },
    reference: "SAC-TEST",
    submittedAt: details.consentAt,
    privateUrl,
  });
  assert.ok(email.text.includes("HSC / equivalent passing year: 2019"));
  assert.ok(email.text.includes("  • Research paper"));
  assert.ok(email.text.includes("Campaign name: Scholarships & admissions"));
  assert.ok(email.text.includes(privateUrl));
  assert.ok(!email.text.includes('"test":'));
  assert.ok(!email.text.includes("hscYear:"));
  assert.ok(!email.html.includes("<img"));
  assert.ok(email.html.includes("&lt;img"));
  assert.ok(email.html.includes("Scholarships &amp; admissions"));
  assert.ok(email.html.includes("First line<br>Second line"));
  assert.ok(email.html.includes(`<a href="${privateUrl}"`));
});

test("O/A Level assessments and staff emails preserve subject grades and the exam board", () => {
  const oa = {
    ...assessment,
    academicSystem: "O / A Levels" as const,
    examBoard: "Cambridge International",
    sscGrade: "Mathematics: A*\nEnglish: B",
    hscGrade: "Biology: A\nChemistry: B",
  };
  const rows = buildAssessmentSections({ assessment: oa }).flatMap(
    (s) => s.rows,
  );
  assert.equal(
    rows.find((r) => r.label === "O Level subjects and grades")?.value,
    oa.sscGrade,
  );
  assert.equal(
    rows.find((r) => r.label === "A Level subjects and grades")?.value,
    oa.hscGrade,
  );
  assert.equal(rows.find((r) => r.label === "Exam board")?.value, oa.examBoard);
  assert.ok(!rows.some((r) => /SSC|HSC/.test(r.label)));
  const email = buildStaffAssessmentEmail({
    assessment: oa,
    reference: "SAC-TEST",
    privateUrl: "https://example.com/admin/leads/test",
  });
  assert.ok(
    email.text.includes(
      "A Level subjects and grades: Biology: A\nChemistry: B",
    ),
  );
  assert.ok(email.html.includes("Biology: A<br>Chemistry: B"));
  assert.ok(email.text.includes("Exam board: Cambridge International"));
});

test("pending and not-applicable A Levels omit hidden stale results", () => {
  for (const hscStatus of [
    "Result Pending / Appearing",
    "Not Applicable",
  ] as const) {
    const rows = buildAssessmentSections({
      assessment: {
        ...assessment,
        academicSystem: "O / A Levels",
        hscStatus,
      },
    }).flatMap((s) => s.rows);
    assert.ok(!rows.some((r) => r.label === "A Level subjects and grades"));
    assert.equal(
      rows.find((r) => r.label === "Expected A Level passing year")?.value,
      hscStatus === "Not Applicable" ? undefined : assessment.hscYear,
    );
  }
});
