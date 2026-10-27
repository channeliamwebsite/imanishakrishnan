import { z } from "zod";

/**
 * Connect page enquiries — shared by the form (client), the server action and the admin inbox.
 * The categories are enquiry types for routing, not claims that each is a service on offer.
 */
export const ENQUIRY_CATEGORIES = [
  {
    value: "advisory",
    label: "Strategic Business Advisory",
    description: "Conversations around business growth, market opportunities, sales, and digital transformation.",
  },
  {
    value: "media-storytelling",
    label: "Digital Media & Storytelling",
    description:
      "Explore conversations around digital media, business storytelling, content, and building meaningful audience connections.",
  },
  {
    value: "ecosystem",
    label: "Ecosystem & Business Collaborations",
    description:
      "Connect about entrepreneurship initiatives, industry engagements, business events, and opportunities to bring people and ideas together.",
  },
  {
    value: "speaking",
    label: "Speaking & Events",
    description: "Enquiries about speaking opportunities, panel discussions, conferences, and industry events.",
  },
  {
    value: "press",
    label: "Media & Press",
    description: "For interviews, press enquiries, editorial opportunities, and media-related conversations.",
  },
  {
    value: "other",
    label: "Other Enquiries",
    description: "Have a different idea, opportunity, or question? Share it with us.",
  },
] as const;

export type EnquiryCategory = (typeof ENQUIRY_CATEGORIES)[number]["value"];
export const ENQUIRY_CATEGORY_VALUES = ENQUIRY_CATEGORIES.map((c) => c.value) as [EnquiryCategory, ...EnquiryCategory[]];
export const categoryLabel = (value: string) => ENQUIRY_CATEGORIES.find((c) => c.value === value)?.label ?? value;

/** Where enquiries are sent by email (server-side; overridable with ENQUIRY_TO_EMAIL). */
export const ENQUIRY_CONTACT_EMAIL = "ceo@channeliam.com";

const trimmed = (label: string, min: number, max: number) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(min, min <= 1 ? `${label} is required` : `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be at most ${max} characters`)
    .optional()
    .transform((v) => v || undefined);

/** What a visitor submits. Limits match firestore.rules (enquiries). */
export const enquirySchema = z.object({
  name: trimmed("Name", 1, 120),
  email: trimmed("Email", 1, 200).pipe(z.email("Enter a valid email address")),
  organisation: optionalText(160),
  phone: optionalText(40),
  profileUrl: optionalText(300).refine((v) => v === undefined || /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v), {
    message: "Enter a full web address, e.g. https://www.linkedin.com/in/…",
  }),
  category: z.enum(ENQUIRY_CATEGORY_VALUES, { error: "Choose what you would like to connect about" }),
  message: trimmed("Message", 10, 5000),
  consent: z.literal(true, { error: "Please agree so we can reply to you" }),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

export type EnquiryFieldErrors = Partial<Record<keyof Enquiry, string>>;
/**
 * `lead`: the enquiry was confirmed as saved — the only case that may count as a conversion.
 * Spam-guard "successes" and email-only deliveries report ok without a lead.
 */
export type EnquiryResult = { ok: true; lead: boolean } | { ok: false; error: string; fieldErrors?: EnquiryFieldErrors };

/** Zod issues → one message per field (first wins), for the form and the server action. */
export function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]): EnquiryFieldErrors {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out as EnquiryFieldErrors;
}
