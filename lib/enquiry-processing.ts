import { ENQUIRY_CONTACT_EMAIL, enquirySchema, fieldErrorsFrom, type Enquiry, type EnquiryResult } from "./enquiries";

/**
 * The Connect enquiry pipeline, free of Next.js and Firebase so it can be unit-tested
 * (tests/enquiry-processing.test.ts). app/(site)/connect/actions.ts supplies the real dependencies.
 *
 * Order: validate → spam guards → rate limit → email → save. The email is attempted first so its
 * outcome can be stored on the record (`notified`) — visitors can create an enquiry but never update
 * it, so there is no later write. Either channel is enough: the visitor sees success when the
 * enquiry was saved OR emailed, and an error only when both failed (nothing was received, so a
 * retry cannot create a duplicate). A failed email never prevents the save.
 */

export interface EnquiryDeps {
  /** Emails the enquiry; resolves false on any failure (never throws). */
  email(enquiry: Enquiry): Promise<boolean>;
  /** Stores the enquiry with the email outcome; resolves false on any failure (never throws). */
  save(enquiry: Enquiry, notified: boolean): Promise<boolean>;
  /** True when this sender has submitted too often. */
  rateLimited(): boolean | Promise<boolean>;
  now(): number;
}

/** Submissions faster than this after the form was shown are treated as automated. */
export const MIN_FILL_MS = 3000;

export type EnquiryOutcome = EnquiryResult & {
  /** For logs/tests only — never shown to visitors. */
  outcome: "invalid" | "spam" | "rate-limited" | "saved" | "emailed-only" | "failed";
};

export async function processEnquiry(raw: unknown, deps: EnquiryDeps): Promise<EnquiryOutcome> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, outcome: "invalid", error: "Please check the highlighted fields." };
  }
  const input = raw as Record<string, unknown>;

  // Honeypot (a hidden field people never fill) or an implausibly fast submission: report success
  // without storing anything, so automated senders learn nothing.
  const startedAt = typeof input.startedAt === "number" ? input.startedAt : undefined;
  if (input.website || (startedAt !== undefined && deps.now() - startedAt < MIN_FILL_MS)) {
    return { ok: true, lead: false, outcome: "spam" };
  }

  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, outcome: "invalid", error: "Please check the highlighted fields.", fieldErrors: fieldErrorsFrom(parsed.error.issues) };
  }
  if (await deps.rateLimited()) {
    return { ok: false, outcome: "rate-limited", error: "Too many enquiries in a short time. Please try again later." };
  }

  const enquiry = parsed.data;
  // The deps never throw by contract; an unexpected throw still counts as that channel failing.
  const emailed = await deps.email(enquiry).catch(() => false);
  const saved = await deps.save(enquiry, emailed).catch(() => false);
  if (saved) return { ok: true, lead: true, outcome: "saved" };
  // Received by email only: the visitor sees success (a retry would duplicate it), but it is not
  // counted as a lead — a conversion is reported only for an enquiry confirmed as saved.
  if (emailed) return { ok: true, lead: false, outcome: "emailed-only" };
  return {
    ok: false,
    outcome: "failed",
    error: `Your enquiry could not be sent just now. Please try again in a moment, or email ${ENQUIRY_CONTACT_EMAIL} directly.`,
  };
}
