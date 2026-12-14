// This version identifies the wording accepted by new submissions only.
export const PRIVACY_CONSENT_VERSION = "profile-sharing-v2-2026-12-14";

export const PRIVACY_CONSENT = {
  en: {
    before:
      "I agree that Study Abroad Consultant may collect and use my information, share relevant details with its authorised counsellors and university authorities for profile screening and admission assessment, and contact me regarding my study abroad plans. I have read the ",
    link: "Privacy Policy",
    after: ".",
  },
  bn: {
    before:
      "আমি সম্মতি দিচ্ছি যে স্টাডি অ্যাব্রোড কনসালট্যান্ট আমার তথ্য সংগ্রহ ও ব্যবহার করতে পারবে এবং আমার একাডেমিক প্রোফাইল যাচাই ও ভর্তির যোগ্যতা মূল্যায়নের জন্য প্রয়োজনীয় তথ্য অনুমোদিত কাউন্সেলর ও সংশ্লিষ্ট বিশ্ববিদ্যালয় কর্তৃপক্ষের সঙ্গে শেয়ার করতে পারবে। আমার বিদেশে উচ্চশিক্ষার পরিকল্পনা সম্পর্কে আমার সঙ্গে যোগাযোগ করা যাবে। আমি ",
    link: "গোপনীয়তা নীতি",
    after: " পড়েছি।",
  },
} as const;

export const PRIVACY_CONSENT_TEXT = {
  en:
    PRIVACY_CONSENT.en.before +
    PRIVACY_CONSENT.en.link +
    PRIVACY_CONSENT.en.after,
  bn:
    PRIVACY_CONSENT.bn.before +
    PRIVACY_CONSENT.bn.link +
    PRIVACY_CONSENT.bn.after,
};
