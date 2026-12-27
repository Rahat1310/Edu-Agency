/**
 * Default agency WhatsApp number in international format without leading plus.
 * Corresponds to the agency's hotline: +880 1354-935958.
 */
export const DEFAULT_AGENCY_WHATSAPP = "8801354935958";

export function programmeEnquiryMessage(
  locale: "en" | "bn",
  context: {
    university?: string | null;
    programme?: string | null;
    intake?: string | null;
    country?: string | null;
  },
) {
  const bn = locale === "bn";
  const fields = [
    [bn ? "বিশ্ববিদ্যালয়" : "University", context.university],
    [bn ? "প্রোগ্রাম" : "Programme", context.programme],
    [bn ? "ইনটেক" : "Intake", context.intake],
    [bn ? "দেশ" : "Country", context.country],
  ];
  return [
    bn
      ? "আসসালামু আলাইকুম। আমি নিচের প্রোগ্রামে আবেদন করতে আগ্রহী।"
      : "Hello, I am interested in applying for the following programme.",
    "",
    ...fields
      .filter(([, value]) => value?.trim())
      .map(([label, value]) => `${label}: ${value}`),
    "",
    bn
      ? "ভর্তি, স্কলারশিপ ও আবেদন প্রক্রিয়া সম্পর্কে বিস্তারিত জানতে চাই।"
      : "Please provide admission, scholarship and application details.",
  ].join("\n");
}

export function getWhatsAppHref(
  message: string = "",
  customPhone?: string,
): string {
  const raw =
    customPhone ||
    process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER ||
    DEFAULT_AGENCY_WHATSAPP;
  const phone = raw.replace(/\D/g, "");
  const text = encodeURIComponent(message);

  if (phone) {
    return text
      ? `https://wa.me/${phone}?text=${text}`
      : `https://wa.me/${phone}`;
  }

  return text ? `https://wa.me/?text=${text}` : "https://wa.me/";
}
