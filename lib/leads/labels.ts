import type {
  LeadContactStatus,
  LeadDestinationInterest,
  LeadStatus,
} from "@/db/schema";
import {
  leadContactStatuses,
  leadDestinationInterests,
  leadStatuses,
} from "@/db/schema";

export const leadDestinationLabels: Record<LeadDestinationInterest, string> = {
  china: "China",
  india: "India",
  malaysia: "Malaysia",
  south_korea: "South Korea",
  undecided: "Undecided",
};

export const leadStatusLabels: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  not_connected: "Not connected",
  not_interested: "Not interested",
  documents: "Documents",
  applied: "Applied",
  offer: "Offer",
  visa: "Visa",
  departed: "Departed",
};

export const leadDestinationOptions = leadDestinationInterests;
export const leadStatusOptions = leadStatuses;
export const leadContactStatusOptions = leadContactStatuses;
export const leadContactStatusLabels: Record<LeadContactStatus, string> = {
  new: "New",
  contacted: "Contacted",
  whatsapp_message: "WhatsApp message",
  phone_call: "Phone call",
  not_connected: "Not connected",
  not_interested: "Not interested",
  file_open: "File open",
};
export const leadSourceLabels: Record<string, string> = {
  website: "Website",
  contact: "Contact form",
  "home-cta": "Homepage enquiry",
  "eligibility-quiz": "Eligibility quiz",
  chatbot: "Chatbot",
  consultation: "Profile assessment",
  "self-signup": "Student signup",
  "student-application": "Submitted application",
};

export function daysSince(iso: string | null): number {
  if (!iso) {
    return 0;
  }

  const start = new Date(iso);
  if (Number.isNaN(start.getTime())) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - start.getTime()) / 86_400_000));
}

export function formatDaysInStage(days: number): string {
  if (days <= 0) {
    return "Today";
  }

  return days === 1 ? "1 day" : `${days} days`;
}

export function formatLeadDate(value: string | null): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
