import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PrivacyConsentText } from "@/components/privacy-consent-text";
import { leadSubmissionSchema } from "@/lib/schemas/lead";
import { eligibilitySubmissionSchema } from "@/lib/schemas/eligibility";
import { assessmentSchema } from "@/lib/consultation/schema";
import { PRIVACY_CONSENT_TEXT } from "@/lib/privacy-consent";
import { privacyPolicy } from "@/lib/privacy-policy";

test("all public form schemas require explicit boolean consent", () => {
  for (const schema of [
    leadSubmissionSchema,
    eligibilitySubmissionSchema,
    assessmentSchema,
  ]) {
    for (const consent of [false, undefined, null, "true", "on", 1]) {
      assert.equal(schema.shape.consent.safeParse(consent).success, false);
    }
    assert.equal(schema.shape.consent.safeParse(true).success, true);
  }
});

test("consent links use the matching language and preserve the form in another tab", () => {
  for (const locale of ["en", "bn"] as const) {
    const html = renderToStaticMarkup(
      createElement(PrivacyConsentText, { locale }),
    );
    assert.match(
      html,
      new RegExp(`href="${locale === "bn" ? "/bn/privacy" : "/privacy"}"`),
    );
    assert.match(html, /target="_blank"/);
    assert.match(html, /rel="noopener noreferrer"/);
    const text = html.replace(/<[^>]+>/g, "");
    assert.equal(text, PRIVACY_CONSENT_TEXT[locale]);
  }
});

test("both privacy versions contain all fourteen sections and confirmed sharing purposes", () => {
  assert.equal(privacyPolicy.en.sections.length, 14);
  assert.equal(privacyPolicy.bn.sections.length, 14);
  assert.match(
    privacyPolicy.en.sections[3]!.paragraphs[0]!,
    /authorised counsellors and relevant university authorities/,
  );
  assert.match(
    privacyPolicy.bn.sections[3]!.paragraphs[0]!,
    /অনুমোদিত কাউন্সেলর এবং সংশ্লিষ্ট বিশ্ববিদ্যালয় কর্তৃপক্ষ/,
  );
});
