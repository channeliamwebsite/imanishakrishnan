"use server";

import { headers } from "next/headers";
import { addDoc, collection, getFirestore, serverTimestamp } from "firebase/firestore/lite";
import { getFirebaseApp } from "@/lib/firebase/config";
import { PRIVATE_COLLECTIONS } from "@/lib/firebase/collections";
import { ENQUIRY_CONTACT_EMAIL, categoryLabel, type Enquiry, type EnquiryResult } from "@/lib/enquiries";
import { processEnquiry } from "@/lib/enquiry-processing";

/**
 * Connect page enquiries — a server action (a public endpoint), so the submission is validated
 * here, never trusted from the browser. The pipeline lives in lib/enquiry-processing.ts; this file
 * supplies the real email (Resend), storage (Firestore `enquiries`, create-only for visitors — see
 * firestore.rules) and rate limit. Logs never include message contents, names or email addresses.
 */

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const EMAIL_TIMEOUT_MS = 8000;
/** Best effort only (per server instance) — validation, the honeypot and timing do most of the work. */
const recent = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  hits.push(now);
  recent.set(key, hits);
  if (recent.size > 5000) recent.clear(); // bound memory
  return hits.length > RATE_MAX;
}

export async function submitEnquiry(input: unknown): Promise<EnquiryResult> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const result = await processEnquiry(input, {
    email: emailEnquiry,
    save: saveEnquiry,
    rateLimited: () => rateLimited(ip),
    now: Date.now,
  });
  if (result.outcome === "failed" || result.outcome === "emailed-only") console.error(`[connect] enquiry ${result.outcome}`);
  // Return only what the visitor may see (no internal outcome codes).
  return result.ok ? { ok: true, lead: result.lead } : { ok: false, error: result.error, fieldErrors: result.fieldErrors };
}

/** Stores the enquiry (create-only for visitors — see firestore.rules) with the email outcome. */
async function saveEnquiry(enquiry: Enquiry, notified: boolean): Promise<boolean> {
  const app = getFirebaseApp();
  if (!app) {
    console.error("[connect] enquiry not saved: Firebase is not configured");
    return false;
  }
  try {
    await addDoc(collection(getFirestore(app), PRIVATE_COLLECTIONS.enquiries), {
      name: enquiry.name,
      email: enquiry.email,
      ...(enquiry.organisation ? { organisation: enquiry.organisation } : {}),
      ...(enquiry.phone ? { phone: enquiry.phone } : {}),
      ...(enquiry.profileUrl ? { profileUrl: enquiry.profileUrl } : {}),
      category: enquiry.category,
      message: enquiry.message,
      consent: true,
      status: "new",
      source: "connect",
      notified,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    // e.g. "permission-denied" when the enquiries rule is not deployed. Code only — no personal data.
    const code = (error as { code?: string })?.code ?? (error instanceof Error ? error.name : "unknown");
    console.error("[connect] enquiry not saved:", code);
    return false;
  }
}

/** One line, no control characters — for the email subject (visitor-supplied name). */
const oneLine = (s: string, max = 80) => s.replace(/[\r\n\t\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);

/**
 * Emails the enquiry through Resend's HTTP API when RESEND_API_KEY and ENQUIRY_FROM_EMAIL are set.
 * ENQUIRY_FROM_EMAIL is the SENDER (an address on a domain verified in Resend); the recipient is
 * ENQUIRY_TO_EMAIL, else ceo@channeliam.com. Plain text only (visitor input is never rendered as
 * HTML); replies go to the visitor. Times out after 8 s and never throws.
 */
async function emailEnquiry(enquiry: Enquiry): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  if (!apiKey || !from) return false;
  const to = process.env.ENQUIRY_TO_EMAIL || ENQUIRY_CONTACT_EMAIL;
  const lines = [
    `Category: ${categoryLabel(enquiry.category)}`,
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    enquiry.organisation && `Organisation: ${enquiry.organisation}`,
    enquiry.phone && `Phone: ${enquiry.phone}`,
    enquiry.profileUrl && `Website / LinkedIn: ${enquiry.profileUrl}`,
    "",
    enquiry.message,
    "",
    "— Sent from the Connect page (iamnisha.in/connect). Also saved in Admin → Enquiries.",
  ].filter((l): l is string => typeof l === "string");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `New enquiry: ${categoryLabel(enquiry.category)} — ${oneLine(enquiry.name)}`,
        text: lines.join("\n"),
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });
    if (!res.ok) console.error("[connect] enquiry email failed: HTTP", res.status);
    return res.ok;
  } catch (error) {
    console.error("[connect] enquiry email failed:", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
