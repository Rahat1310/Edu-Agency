import type { Locale } from "@/lib/i18n/config";

// Date of this policy revision. Set to the actual release date if published later.
export const PRIVACY_LAST_UPDATED = "2026-12-14";

type PolicySection = { title: string; paragraphs: string[]; items?: string[] };
type Policy = {
  introduction: string;
  updatedLabel: string;
  sections: PolicySection[];
};

export const privacyPolicy: Record<Locale, Policy> = {
  en: {
    introduction:
      "How Study Abroad Consultant handles the personal and academic information you share when seeking study abroad guidance, using our website or managing a student application.",
    updatedLabel: "Last updated",
    sections: [
      {
        title: "Introduction",
        paragraphs: [
          "Study Abroad Consultant is an education consultancy based in Dhaka, Bangladesh. This policy explains the information collected through our enquiry and consultation forms, eligibility assessment, student portal and related communications, and how we use it to support your study plans. Please provide only information relevant to your enquiry or application.",
        ],
      },
      {
        title: "Information We Collect",
        paragraphs: [
          "The information requested depends on the form and stage of your application. Not every enquiry requires all of the following:",
        ],
        items: [
          "Full name; date of birth or age; location, address and nationality where requested.",
          "Contact number, WhatsApp number and email address; guardian name and contact number in the student application where provided.",
          "Academic qualifications, institutions, subjects, passing years and results, including SSC, HSC or equivalent, Bachelor's and Master's or other postgraduate results; study gaps and explanations.",
          "Language qualifications and scores, including IELTS, TOEFL, HSK, TOPIK and other tests or evidence requested by the assessment form.",
          "Preferred country, university, programme, degree level and intake; financial preferences and budget shared through the eligibility assessment or counselling.",
          "Passport status and, at the application stage, passport number, expiry date, passport copies and academic documents where applicable. Supporting information may include recommendations, research publications and other relevant documents.",
          "Enquiry messages, assessment answers and results, application progress, document review feedback and communication history. Forms may capture campaign referral details. Request IP addresses are used for rate limiting and, where configured, spam verification.",
        ],
      },
      {
        title: "How We Use Your Information",
        paragraphs: [
          "We use relevant details to respond to enquiries, understand your academic background and preferences, assess initial eligibility, identify suitable study and scholarship options, prepare applications and manage documents and follow-up. We also use account and technical information to provide portal access, prevent misuse and understand website performance. A profile assessment or automated suggestion is guidance; it is not a university admission, scholarship or visa decision.",
        ],
      },
      {
        title: "Information Sharing and Disclosure",
        paragraphs: [
          "Information submitted by students may be shared with our authorised counsellors and relevant university authorities to facilitate academic profile screening, eligibility assessment, scholarship evaluation and admission processing.",
          "Relevant information is also processed by the technical services described below where they are used to operate the website and deliver communications. This policy does not mean that every enquiry is sent to every university. Please discuss any restrictions on sharing your information with our team before application processing.",
        ],
      },
      {
        title: "Academic Profile Screening",
        paragraphs: [
          "Our counsellors review your education, results, language proficiency, study gaps, preferred subject and available budget to discuss realistic options. The eligibility checker applies preliminary rules to the answers you provide and saves the result with your enquiry. Relevant academic details may be shared with university authorities for screening or scholarship evaluation. Final requirements and decisions belong to the university or awarding authority.",
        ],
      },
      {
        title: "University Application Processing",
        paragraphs: [
          "If you proceed with an application, the student portal can hold personal and passport details, academic history, university and course preferences, and uploaded documents. Authorised staff review the file, request corrections and track processing stages. Relevant information and documents may be provided to the chosen university authorities for admission processing. Please keep your details accurate and tell us about changes.",
        ],
      },
      {
        title: "Communication and Follow-up",
        paragraphs: [
          "We may use your phone, WhatsApp number or email to respond to your enquiry, discuss study options, confirm an assessment and provide application or deadline updates. The system supports email notifications and configured follow-up messaging. Tell our team if your contact details or communication preferences change, or if you no longer wish to receive enquiry follow-ups. Any separate promotional marketing permission should be considered separately from the information needed to handle your enquiry.",
        ],
      },
      {
        title: "Data Storage and Security",
        paragraphs: [
          "Submitted records are stored in the platform's PostgreSQL database. Student sign-in is handled through Clerk. Where document storage is configured, uploaded student files use private object storage and authorised, time-limited links. Staff access is restricted through application roles, and document access checks the linked student file or staff permissions. The website also includes input validation and request limits. These safeguards reduce risk but cannot guarantee that any online service is completely secure. Do not send passwords or unrelated sensitive information in the public chat.",
        ],
      },
      {
        title: "Data Retention",
        paragraphs: [
          "The platform stores enquiry, assessment, application and communication records to support case handling and follow-up. No fixed deletion period is currently specified in this policy; the implementation does not establish an automatic deletion schedule for all student records. Contact us to ask about the information held for your case or to request deletion. We will explain any information that needs to be retained for an ongoing application or another applicable requirement when reviewing your request.",
        ],
      },
      {
        title: "Cookies and Analytics",
        paragraphs: [
          "Authentication services may use cookies or similar browser storage to maintain sign-in and security. The website includes Vercel Analytics, Speed Insights and Google Tag Manager code to support usage and performance measurement; actual tracking depends on the deployed configuration and your browser settings. Tag Manager can load additional tags according to its configuration. You can manage cookies through your browser, although restricting essential storage may affect sign-in or other functions.",
        ],
      },
      {
        title: "Access, Correction and Deletion Requests",
        paragraphs: [
          "Email support@studyabroadconsultantbd.com to request access to, correction of or deletion of information you submitted. Include your name, the contact details used for the enquiry and an application reference if available; avoid sending a passport copy in the first email. We may need to verify your identity before disclosing or changing a student file. We will review the request and explain any practical limits, including information already submitted to a university or held by an independent service.",
        ],
      },
      {
        title: "Third-Party Services",
        paragraphs: [
          "The implementation uses Neon/PostgreSQL for records and Clerk for accounts, and supports Cloudflare R2 document storage, Resend email, WhatsApp Cloud API, a configured SMS service, Inngest background jobs and Upstash caching or request limits. Optional functions depend on deployment settings. External WhatsApp, social media and Google Maps links or embeds are also present.",
          "The public FAQ chat sends submitted questions to a configured AI provider through Groq, Gemini or OpenRouter; programme recommendation tools may also process profile details through the configured AI service. Avoid submitting passport numbers, documents or other sensitive personal details to the public chat. These services and university websites handle information according to their own terms and privacy policies; review those policies when using them.",
        ],
      },
      {
        title: "Changes to This Privacy Policy",
        paragraphs: [
          "We may revise this policy when our services or information-handling practices change. The revised policy will appear on this page with an updated date. Read the current policy before submitting new information.",
        ],
      },
      {
        title: "Contact Information",
        paragraphs: [
          "For questions about this policy or your information, contact Study Abroad Consultant using the details below.",
        ],
      },
    ],
  },
  bn: {
    introduction:
      "বিদেশে উচ্চশিক্ষার পরামর্শ নেওয়া, ওয়েবসাইট ব্যবহার করা বা ভর্তির আবেদন পরিচালনার সময় আপনার দেওয়া ব্যক্তিগত ও শিক্ষাগত তথ্য স্টাডি অ্যাব্রোড কনসালট্যান্ট কীভাবে ব্যবহার করে, তা এই নীতিতে ব্যাখ্যা করা হয়েছে।",
    updatedLabel: "সর্বশেষ হালনাগাদ",
    sections: [
      {
        title: "ভূমিকা",
        paragraphs: [
          "স্টাডি অ্যাব্রোড কনসালট্যান্ট বাংলাদেশের ঢাকাভিত্তিক একটি শিক্ষা পরামর্শ প্রতিষ্ঠান। যোগাযোগ ও পরামর্শের ফর্ম, যোগ্যতা মূল্যায়ন, শিক্ষার্থী পোর্টাল এবং সংশ্লিষ্ট যোগাযোগের মাধ্যমে আমরা কী তথ্য সংগ্রহ করি ও আপনার পড়াশোনার পরিকল্পনায় সহায়তার জন্য তা কীভাবে ব্যবহার করি, এই নীতিতে জানানো হয়েছে। আপনার জিজ্ঞাসা বা আবেদনের সঙ্গে প্রাসঙ্গিক তথ্যই দিন।",
        ],
      },
      {
        title: "আমরা যেসব তথ্য সংগ্রহ করি",
        paragraphs: [
          "কোন ফর্ম ব্যবহার করছেন এবং আবেদন কোন পর্যায়ে আছে, তার ওপর প্রয়োজনীয় তথ্য নির্ভর করে। প্রাথমিক জিজ্ঞাসার জন্য নিচের সব তথ্য লাগে না:",
        ],
        items: [
          "পূর্ণ নাম, জন্মতারিখ বা বয়স এবং প্রযোজ্য ক্ষেত্রে বর্তমান অবস্থান, ঠিকানা ও জাতীয়তা।",
          "ফোন নম্বর, হোয়াটসঅ্যাপ নম্বর ও ইমেইল ঠিকানা; শিক্ষার্থীর আবেদন ফর্মে দেওয়া হলে অভিভাবকের নাম ও যোগাযোগের নম্বর।",
          "শিক্ষাগত যোগ্যতা, প্রতিষ্ঠানের নাম, বিষয়, পাসের বছর ও ফলাফল; এসএসসি, এইচএসসি বা সমমান, স্নাতক, স্নাতকোত্তর ও অন্যান্য উচ্চতর ডিগ্রির তথ্য; পড়াশোনায় বিরতি ও তার কারণ।",
          "ভাষাগত যোগ্যতা ও স্কোর, যেমন IELTS, TOEFL, HSK, TOPIK এবং মূল্যায়ন ফর্মে চাওয়া অন্যান্য পরীক্ষা বা প্রমাণ।",
          "পছন্দের দেশ, বিশ্ববিদ্যালয়, প্রোগ্রাম, ডিগ্রির স্তর ও ইনটেক; যোগ্যতা মূল্যায়ন বা কাউন্সেলিংয়ে জানানো আর্থিক পছন্দ ও বাজেট।",
          "পাসপোর্ট আছে কি না এবং আবেদন পর্যায়ে প্রযোজ্য ক্ষেত্রে পাসপোর্ট নম্বর, মেয়াদ, পাসপোর্টের কপি ও শিক্ষাগত নথি। প্রাসঙ্গিক সুপারিশপত্র, গবেষণা প্রকাশনা ও অন্যান্য সহায়ক নথির তথ্যও নেওয়া হতে পারে।",
          "আপনার বার্তা, মূল্যায়নের উত্তর ও ফলাফল, আবেদনের অগ্রগতি, নথি পর্যালোচনার মন্তব্য এবং যোগাযোগের ইতিহাস। ফর্মে প্রচারণার রেফারেল তথ্য যুক্ত হতে পারে। অতিরিক্ত অনুরোধ ঠেকাতে এবং চালু থাকলে স্প্যাম যাচাইয়ের জন্য অনুরোধের আইপি ঠিকানা ব্যবহার করা হয়।",
        ],
      },
      {
        title: "আপনার তথ্য কীভাবে ব্যবহার করি",
        paragraphs: [
          "জিজ্ঞাসার উত্তর দেওয়া, শিক্ষাগত যোগ্যতা ও পছন্দ বোঝা, প্রাথমিক যোগ্যতা মূল্যায়ন, উপযুক্ত বিশ্ববিদ্যালয় ও স্কলারশিপের সুযোগ খোঁজা, আবেদন ও নথি প্রস্তুত এবং পরবর্তী যোগাযোগের জন্য প্রাসঙ্গিক তথ্য ব্যবহার করি। পোর্টালে প্রবেশের ব্যবস্থা, অপব্যবহার প্রতিরোধ ও ওয়েবসাইটের কার্যকারিতা বোঝার জন্য অ্যাকাউন্ট ও কারিগরি তথ্যও ব্যবহার করা হয়। প্রোফাইল মূল্যায়ন বা স্বয়ংক্রিয় পরামর্শ কোনো বিশ্ববিদ্যালয়ের ভর্তি, স্কলারশিপ বা ভিসার সিদ্ধান্ত নয়।",
        ],
      },
      {
        title: "তথ্য শেয়ার ও প্রকাশ",
        paragraphs: [
          "শিক্ষার্থীদের দেওয়া তথ্য একাডেমিক প্রোফাইল যাচাই, যোগ্যতা মূল্যায়ন, স্কলারশিপ মূল্যায়ন ও ভর্তি প্রক্রিয়া পরিচালনার জন্য আমাদের অনুমোদিত কাউন্সেলর এবং সংশ্লিষ্ট বিশ্ববিদ্যালয় কর্তৃপক্ষের সঙ্গে শেয়ার করা হতে পারে।",
          "ওয়েবসাইট পরিচালনা ও যোগাযোগ পাঠাতে নিচে বর্ণিত কারিগরি সেবাগুলো ব্যবহার করা হলে সেগুলোও প্রয়োজনীয় তথ্য প্রক্রিয়াকরণ করে। প্রতিটি জিজ্ঞাসার তথ্য সব বিশ্ববিদ্যালয়ে পাঠানো হয়—এই নীতির অর্থ তা নয়। তথ্য শেয়ার করার ক্ষেত্রে আপনার কোনো সীমাবদ্ধতা থাকলে আবেদন প্রক্রিয়া শুরুর আগে আমাদের দলকে জানান।",
        ],
      },
      {
        title: "একাডেমিক প্রোফাইল যাচাই",
        paragraphs: [
          "সম্ভাব্য পড়াশোনার পথ নিয়ে আলোচনা করতে কাউন্সেলর আপনার যোগ্যতা, ফলাফল, ভাষাদক্ষতা, পড়াশোনায় বিরতি, পছন্দের বিষয় ও বাজেট পর্যালোচনা করেন। যোগ্যতা যাচাইয়ের টুল আপনার উত্তরের ওপর প্রাথমিক নিয়ম প্রয়োগ করে এবং জিজ্ঞাসার সঙ্গে ফল সংরক্ষণ করে। যাচাই বা স্কলারশিপ মূল্যায়নের জন্য প্রাসঙ্গিক একাডেমিক তথ্য বিশ্ববিদ্যালয় কর্তৃপক্ষকে দেওয়া হতে পারে। চূড়ান্ত শর্ত ও সিদ্ধান্ত সংশ্লিষ্ট বিশ্ববিদ্যালয় বা বৃত্তি প্রদানকারী কর্তৃপক্ষ নির্ধারণ করে।",
        ],
      },
      {
        title: "বিশ্ববিদ্যালয়ে ভর্তির আবেদন প্রক্রিয়া",
        paragraphs: [
          "আবেদন এগিয়ে নিলে শিক্ষার্থী পোর্টালে ব্যক্তিগত ও পাসপোর্টের তথ্য, শিক্ষাগত ইতিহাস, বিশ্ববিদ্যালয় ও কোর্সের পছন্দ এবং আপলোড করা নথি রাখা যেতে পারে। অনুমোদিত কর্মীরা ফাইল পর্যালোচনা করেন, সংশোধন চান ও অগ্রগতি নথিভুক্ত করেন। ভর্তি প্রক্রিয়ার জন্য নির্বাচিত বিশ্ববিদ্যালয় কর্তৃপক্ষকে প্রাসঙ্গিক তথ্য ও নথি দেওয়া হতে পারে। সঠিক তথ্য দিন এবং কোনো পরিবর্তন হলে আমাদের জানান।",
        ],
      },
      {
        title: "যোগাযোগ ও পরবর্তী সহায়তা",
        paragraphs: [
          "আপনার জিজ্ঞাসার উত্তর, পড়াশোনার বিকল্প নিয়ে আলোচনা, মূল্যায়ন জমার প্রাপ্তিস্বীকার এবং আবেদন বা সময়সীমার খবর দিতে ফোন, হোয়াটসঅ্যাপ বা ইমেইল ব্যবহার করতে পারি। সিস্টেমে ইমেইল বিজ্ঞপ্তি ও কনফিগার করা পরবর্তী বার্তা পাঠানোর ব্যবস্থা আছে। যোগাযোগের তথ্য বা পছন্দ বদলালে, অথবা জিজ্ঞাসা-সংক্রান্ত পরবর্তী যোগাযোগ বন্ধ করতে চাইলে আমাদের জানান। আলাদা প্রচারণামূলক বার্তার অনুমতি আপনার জিজ্ঞাসা পরিচালনার জন্য প্রয়োজনীয় তথ্য ব্যবহারের সম্মতি থেকে পৃথকভাবে বিবেচিত হওয়া উচিত।",
        ],
      },
      {
        title: "তথ্য সংরক্ষণ ও নিরাপত্তা",
        paragraphs: [
          "জমা দেওয়া রেকর্ড প্ল্যাটফর্মের PostgreSQL ডেটাবেসে সংরক্ষিত হয়। শিক্ষার্থীদের সাইন-ইন Clerk পরিচালনা করে। নথি সংরক্ষণের সেবা কনফিগার করা থাকলে শিক্ষার্থীর আপলোড করা ফাইল ব্যক্তিগত অবজেক্ট স্টোরেজে থাকে এবং অনুমতি যাচাই করে সীমিত সময়ের লিংক দেওয়া হয়। কর্মীদের প্রবেশাধিকার ভূমিকা অনুযায়ী নিয়ন্ত্রিত হয়; নথি দেখার আগে সংশ্লিষ্ট শিক্ষার্থীর ফাইল বা কর্মীর অনুমতি যাচাই করা হয়। ফর্মের তথ্য যাচাই ও অনুরোধের সীমাও রয়েছে। এসব ব্যবস্থা ঝুঁকি কমায়, তবে কোনো অনলাইন সেবার সম্পূর্ণ নিরাপত্তার নিশ্চয়তা দেয় না। পাবলিক চ্যাটে পাসওয়ার্ড বা অপ্রাসঙ্গিক সংবেদনশীল তথ্য দেবেন না।",
        ],
      },
      {
        title: "কত দিন তথ্য রাখা হয়",
        paragraphs: [
          "ফাইল পরিচালনা ও পরবর্তী সহায়তার জন্য জিজ্ঞাসা, মূল্যায়ন, আবেদন ও যোগাযোগের রেকর্ড রাখা হয়। এই নীতিতে নির্দিষ্ট মুছে ফেলার সময়সীমা ঘোষণা করা হচ্ছে না; বর্তমান ব্যবস্থায় সব শিক্ষার্থীর রেকর্ডের জন্য স্বয়ংক্রিয়ভাবে মুছে ফেলার একক সময়সূচি নেই। আপনার ফাইলের তথ্য জানতে বা মুছে ফেলার অনুরোধ করতে আমাদের সঙ্গে যোগাযোগ করুন। চলমান আবেদন বা অন্য কোনো প্রযোজ্য প্রয়োজনে তথ্য রাখতে হলে অনুরোধ পর্যালোচনার সময় তা জানানো হবে।",
        ],
      },
      {
        title: "কুকি ও অ্যানালিটিক্স",
        paragraphs: [
          "সাইন-ইন সচল রাখা ও নিরাপত্তার জন্য অ্যাকাউন্ট সেবা কুকি বা ব্রাউজারের অনুরূপ স্টোরেজ ব্যবহার করতে পারে। ব্যবহার ও কার্যকারিতা পরিমাপের জন্য ওয়েবসাইটে Vercel Analytics, Speed Insights ও Google Tag Manager-এর কোড রয়েছে; প্রকৃত ট্র্যাকিং চালু থাকা কনফিগারেশন ও আপনার ব্রাউজারের সেটিংসের ওপর নির্ভর করে। Tag Manager-এর সেটিংস অনুযায়ী অতিরিক্ত ট্যাগ লোড হতে পারে। ব্রাউজার থেকে কুকি নিয়ন্ত্রণ করতে পারেন, তবে প্রয়োজনীয় স্টোরেজ বন্ধ করলে সাইন-ইনসহ কিছু কাজে সমস্যা হতে পারে।",
        ],
      },
      {
        title: "তথ্য দেখা, সংশোধন ও মুছে ফেলার অনুরোধ",
        paragraphs: [
          "আপনার দেওয়া তথ্য দেখতে, সংশোধন করতে বা মুছে ফেলার অনুরোধ জানাতে support@studyabroadconsultantbd.com ঠিকানায় ইমেইল করুন। নাম, জিজ্ঞাসার সময় ব্যবহৃত যোগাযোগের তথ্য এবং থাকলে আবেদনের রেফারেন্স দিন; প্রথম ইমেইলেই পাসপোর্টের কপি পাঠাবেন না। শিক্ষার্থীর তথ্য প্রকাশ বা পরিবর্তনের আগে পরিচয় যাচাই করতে হতে পারে। অনুরোধ পর্যালোচনা করে সীমাবদ্ধতা থাকলে জানাব, যেমন ইতিমধ্যে বিশ্ববিদ্যালয়ে পাঠানো বা স্বাধীন কোনো সেবার কাছে থাকা তথ্য।",
        ],
      },
      {
        title: "তৃতীয় পক্ষের সেবা",
        paragraphs: [
          "বর্তমান বাস্তবায়নে রেকর্ডের জন্য Neon/PostgreSQL ও অ্যাকাউন্টের জন্য Clerk ব্যবহৃত হয়। Cloudflare R2-তে নথি সংরক্ষণ, Resend ইমেইল, WhatsApp Cloud API, কনফিগার করা এসএমএস সেবা, Inngest-এর ব্যাকগ্রাউন্ড কাজ এবং Upstash-এর ক্যাশ বা অনুরোধের সীমা ব্যবহারের ব্যবস্থাও রয়েছে। ঐচ্ছিক সেবাগুলো চালু থাকা সেটিংসের ওপর নির্ভর করে। বাইরের হোয়াটসঅ্যাপ, সামাজিক যোগাযোগমাধ্যম ও Google Maps-এর লিংক বা এমবেডও আছে।",
          "পাবলিক FAQ চ্যাটে পাঠানো প্রশ্ন Groq, Gemini বা OpenRouter-এর মাধ্যমে কনফিগার করা এআই সেবায় যায়। প্রোগ্রাম সুপারিশের টুলও কনফিগার করা এআই সেবার মাধ্যমে প্রোফাইলের তথ্য প্রক্রিয়াকরণ করতে পারে। পাবলিক চ্যাটে পাসপোর্ট নম্বর, নথি বা অন্য সংবেদনশীল ব্যক্তিগত তথ্য দেবেন না। এসব সেবা ও বিশ্ববিদ্যালয়ের ওয়েবসাইট তাদের নিজস্ব শর্ত ও গোপনীয়তা নীতি অনুযায়ী তথ্য পরিচালনা করে; ব্যবহারের সময় সংশ্লিষ্ট নীতি পড়ুন।",
        ],
      },
      {
        title: "গোপনীয়তা নীতির পরিবর্তন",
        paragraphs: [
          "সেবা বা তথ্য ব্যবহারের পদ্ধতি বদলালে এই নীতি সংশোধন করতে পারি। হালনাগাদের তারিখসহ সংশোধিত নীতি এই পেজে প্রকাশ করা হবে। নতুন তথ্য জমা দেওয়ার আগে বর্তমান নীতিটি পড়ুন।",
        ],
      },
      {
        title: "যোগাযোগের তথ্য",
        paragraphs: [
          "এই নীতি বা আপনার তথ্য সম্পর্কে জানতে নিচের মাধ্যমে স্টাডি অ্যাব্রোড কনসালট্যান্টের সঙ্গে যোগাযোগ করুন।",
        ],
      },
    ],
  },
};
