import type { Locale } from "@/lib/i18n/config";
export function malaysiaCopy(locale: Locale) {
  const bn = locale === "bn";
  return {
    title: bn
      ? "মালয়েশিয়ার বিশ্ববিদ্যালয় ও অফার"
      : "Malaysia universities & offers",
    explore: bn
      ? "মালয়েশিয়ার বিশ্ববিদ্যালয় ও অফার দেখুন"
      : "Explore Malaysia Universities & Offers",
    intro: bn
      ? "প্রতিষ্ঠান বেছে নিয়ে প্রোগ্রাম, ক্যাম্পাস ও ফি দেখুন। আবেদন ও স্কলারশিপের বিষয়ে আমাদের টিম সহায়তা করবে।"
      : "Choose an institution to explore courses, campuses and fees. Our team can help with applications and scholarship options.",
    dated: bn
      ? "আপনার নির্বাচিত ইনটেকের বর্তমান ফি, আবেদনের শেষ তারিখ ও স্কলারশিপ জানতে আমাদের টিমের সঙ্গে যোগাযোগ করুন।"
      : "Contact our team for current fees, application deadlines and scholarships for your chosen intake.",
    search: bn
      ? "নাম, বিষয় বা ক্যাম্পাস খুঁজুন"
      : "Search name, subject or campus",
    level: bn ? "শিক্ষার স্তর" : "Study level",
    mode: bn ? "পড়ার ধরন" : "Study mode",
    intake: bn ? "ইনটেক" : "Intake",
    all: bn ? "সব" : "All",
    apply: bn ? "খুঁজুন" : "Search",
    reset: bn ? "ফিল্টার মুছুন" : "Clear filters",
    empty: bn
      ? "এই ফিল্টারে কোনো ফল পাওয়া যায়নি।"
      : "No results match these filters.",
    programmes: bn ? "প্রোগ্রাম" : "Programmes",
    fees: bn ? "ফি ও শর্ত দেখুন" : "View fees & conditions",
    assessment: bn
      ? "বিনামূল্যে প্রোফাইল মূল্যায়ন"
      : "Free Profile Assessment",
    schools: bn
      ? "আন্তর্জাতিক স্কুল ও AUSMAT"
      : "International schools & AUSMAT",
    reference: bn
      ? "ফি জানতে আমাদের টিমের সঙ্গে যোগাযোগ করুন"
      : "Contact our team for fees",
    back: bn ? "মালয়েশিয়ার সব প্রতিষ্ঠান" : "All Malaysia institutions",
    historical: bn ? "আগের ফি তালিকা" : "Previous fee schedule",
    confirmation: bn
      ? "বর্তমান তথ্য আমাদের টিমের কাছ থেকে জেনে নিন"
      : "Confirm current details with our team",
    schedules: bn ? "ফি ও পেমেন্টের সময়সূচি" : "Fees and payment schedules",
    conditions: bn
      ? "যোগ্যতা, পেমেন্ট ও অন্যান্য শর্ত"
      : "Eligibility, payment & other conditions",
    unknown: bn ? "আমাদের টিমের কাছ থেকে জেনে নিন" : "Confirm with our team",
    source: bn ? "প্রকাশিত সূত্র" : "Published source",
    note: bn
      ? "প্রোগ্রাম বাছাইয়ে সাহায্য দরকার? আমাদের টিমের সঙ্গে কথা বলুন।"
      : "Need help choosing a programme? Speak with our team.",
    basis: bn
      ? "প্রতিটি ফি কোন মেয়াদের জন্য—বছর, সেমিস্টার বা সম্পূর্ণ কোর্স—তা তালিকায় দেখুন।"
      : "Each fee shows whether it covers a year, a semester or the full course.",
    previous: bn ? "আগের পৃষ্ঠা" : "Previous",
    next: bn ? "পরের পৃষ্ঠা" : "Next",
    page: bn ? "পৃষ্ঠা" : "Page",
    results: bn ? "ফলাফল" : "results",
    provider: bn ? "প্রদানকারী / পার্টনার" : "Provider / partner",
    campus: bn ? "ক্যাম্পাস" : "Campus",
    duration: bn ? "মেয়াদ" : "Duration",
    code: bn ? "প্রোগ্রাম কোড" : "Programme code",
    compare: bn ? "তুলনার জন্য বাছুন" : "Select for comparison",
    compareNow: bn
      ? "বাছাই করা প্রোগ্রাম তুলনা করুন"
      : "Compare selected programmes",
    compareLimit: bn
      ? "সর্বোচ্চ ৩টি প্রোগ্রাম তুলনা করুন।"
      : "Compare up to 3 programmes.",
  };
}
export function malaysiaLevelLabel(level: string, locale: Locale) {
  const labels: Record<string, [string, string]> = {
    graduate_certificate: ["Graduate certificate", "গ্র্যাজুয়েট সার্টিফিকেট"],
    postgraduate_certificate: [
      "Postgraduate certificate",
      "পোস্টগ্র্যাজুয়েট সার্টিফিকেট",
    ],
    postgraduate_diploma: [
      "Postgraduate diploma",
      "পোস্টগ্র্যাজুয়েট ডিপ্লোমা",
    ],
    degree_transfer: ["Degree transfer", "ডিগ্রি ট্রান্সফার"],
    master_phd: ["MPhil / PhD pathway", "এমফিল / পিএইচডি পথ"],
    foundation: [
      "Foundation / pre-university",
      "ফাউন্ডেশন / প্রি-ইউনিভার্সিটি",
    ],
    diploma: ["Diploma", "ডিপ্লোমা"],
    bachelor: ["Bachelor’s", "স্নাতক"],
    master: ["Master’s", "মাস্টার্স"],
    phd: ["PhD / doctorate", "পিএইচডি / ডক্টরেট"],
    language: ["English / language", "ইংরেজি / ভাষা"],
    certificate: ["Certificate", "সার্টিফিকেট"],
    graduate_diploma: ["Graduate diploma", "গ্র্যাজুয়েট ডিপ্লোমা"],
    school: ["School", "স্কুল"],
    ausmat: ["AUSMAT", "AUSMAT"],
    other: ["Other", "অন্যান্য"],
  };
  return labels[level]?.[locale === "bn" ? 1 : 0] ?? level;
}
