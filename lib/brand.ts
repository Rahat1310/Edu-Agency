import type { Locale } from "@/lib/i18n/config";

export const BRAND = {
  en: "Study Abroad Consultant",
  bn: "স্টাডি অ্যাব্রোড কনসালট্যান্ট",
} as const;

export const BRAND_MOTTO = "Study Beyond Borders, Dream Beyond Limits";
export const OFFICE = {
  address: "1st Floor, House 16, Road 14, Nikunja 2, Khilkhet, Dhaka",
  phone: "+880 1354-935958",
  email: "support@studyabroadconsultantbd.com",
  website: "https://studyabroadconsultantbd.com/",
  facebook: "https://www.facebook.com/studyabroadconsultant01",
} as const;

export function brandName(locale: Locale) {
  return BRAND[locale];
}
