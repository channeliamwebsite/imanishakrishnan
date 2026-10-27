/**
 * Unit tests for the Connect enquiry pipeline (lib/enquiry-processing.ts) — no Firebase, email or
 * network: storage and email are fakes.
 *
 *   npm run test:unit
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { processEnquiry, MIN_FILL_MS, type EnquiryDeps } from "../lib/enquiry-processing";
import type { Enquiry } from "../lib/enquiries";

const NOW = 1_800_000_000_000;

const valid = {
  name: "Test Visitor",
  email: "visitor@example.com",
  category: "speaking",
  message: "We would like to invite Nisha to speak at our event.",
  consent: true,
  startedAt: NOW - 60_000,
};

/** Fake dependencies that record every call. */
function fakes(opts: { save?: boolean | "throw"; email?: boolean; limited?: boolean } = {}) {
  const saved: { enquiry: Enquiry; notified: boolean }[] = [];
  const emailed: Enquiry[] = [];
  const deps: EnquiryDeps = {
    async email(enquiry) {
      emailed.push(enquiry);
      return opts.email ?? true;
    },
    async save(enquiry, notified) {
      if (opts.save === "throw") throw new Error("permission-denied");
      if (opts.save === false) return false;
      saved.push({ enquiry, notified });
      return true;
    },
    rateLimited: () => opts.limited ?? false,
    now: () => NOW,
  };
  return { deps, saved, emailed };
}

describe("valid submissions", () => {
  test("a valid enquiry is emailed and saved exactly once, with the email outcome", async () => {
    const f = fakes();
    const r = await processEnquiry(valid, f.deps);
    assert.equal(r.ok, true);
    assert.equal(r.outcome, "saved");
    assert.ok(r.ok && r.lead, "counts as a lead");
    assert.equal(f.saved.length, 1);
    assert.equal(f.emailed.length, 1);
    assert.equal(f.saved[0].notified, true);
    assert.equal(f.saved[0].enquiry.category, "speaking");
  });

  test("optional fields are trimmed and kept; empty ones are dropped", async () => {
    const f = fakes();
    await processEnquiry({ ...valid, organisation: "  Acme  ", phone: "", profileUrl: "https://www.linkedin.com/in/someone" }, f.deps);
    const e = f.saved[0].enquiry;
    assert.equal(e.organisation, "Acme");
    assert.equal(e.phone, undefined);
    assert.equal(e.profileUrl, "https://www.linkedin.com/in/someone");
  });

  test("a 5000-character message is accepted; 5001 is rejected", async () => {
    const ok = await processEnquiry({ ...valid, message: "x".repeat(5000) }, fakes().deps);
    assert.equal(ok.ok, true);
    const tooLong = await processEnquiry({ ...valid, message: "x".repeat(5001) }, fakes().deps);
    assert.equal(tooLong.ok, false);
    assert.ok(!tooLong.ok && tooLong.fieldErrors?.message);
  });
});

describe("validation (server-side, never trusting the browser)", () => {
  const rejects = async (input: unknown, field?: string) => {
    const f = fakes();
    const r = await processEnquiry(input, f.deps);
    assert.equal(r.ok, false);
    assert.equal(r.outcome, "invalid");
    if (field) assert.ok(!r.ok && r.fieldErrors?.[field as keyof Enquiry], `expected an error on ${field}`);
    assert.equal(f.saved.length, 0, "nothing saved");
    assert.equal(f.emailed.length, 0, "nothing emailed");
  };

  test("empty form", async () => {
    await rejects({ startedAt: valid.startedAt });
  });
  test("missing name", () => rejects({ ...valid, name: "   " }, "name"));
  test("invalid email", () => rejects({ ...valid, email: "not-an-email" }, "email"));
  test("missing category", () => rejects({ ...valid, category: "" }, "category"));
  test("unknown category", () => rejects({ ...valid, category: "hacked" }, "category"));
  test("missing message", () => rejects({ ...valid, message: "" }, "message"));
  test("too-short message", () => rejects({ ...valid, message: "hi" }, "message"));
  test("missing consent", () => rejects({ ...valid, consent: false }, "consent"));
  test("consent as a string is not consent", () => rejects({ ...valid, consent: "true" }, "consent"));
  test("non-http profile URL", () => rejects({ ...valid, profileUrl: "javascript:alert(1)" }, "profileUrl"));
  test("unexpected types", async () => {
    await rejects({ ...valid, name: 42 }, "name");
    await rejects({ ...valid, email: ["a@b.co"] }, "email");
    await rejects({ ...valid, message: { text: "hello there friend" } }, "message");
  });
  test("non-object input (null, string, array) does not throw", async () => {
    await rejects(null);
    await rejects("hello");
    await rejects([valid]);
  });
});

describe("failures", () => {
  test("database permission failure + email sent → success (the email carries it), no false loss", async () => {
    const f = fakes({ save: false, email: true });
    const r = await processEnquiry(valid, f.deps);
    assert.equal(r.ok, true);
    assert.equal(r.outcome, "emailed-only");
    assert.ok(r.ok && !r.lead, "not saved → not counted as a lead");
  });

  test("a storage or email dependency that throws is treated as a failure, not a crash", async () => {
    const f = fakes({ save: "throw", email: false });
    const r = await processEnquiry(valid, f.deps);
    assert.equal(r.ok, false);
    assert.equal(r.outcome, "failed");
    const thrower = fakes();
    thrower.deps.email = async () => {
      throw new Error("network");
    };
    const r2 = await processEnquiry(valid, thrower.deps);
    assert.equal(r2.outcome, "saved");
    assert.equal(thrower.saved[0].notified, false);
  });

  test("database AND email failure → an error, never a false success", async () => {
    const f = fakes({ save: false, email: false });
    const r = await processEnquiry(valid, f.deps);
    assert.equal(r.ok, false);
    assert.equal(r.outcome, "failed");
    assert.ok(!r.ok && !/firebase|permission|stack/i.test(r.error), "no internal details shown");
  });

  test("email provider failure → the enquiry is still saved, flagged not notified", async () => {
    const f = fakes({ email: false });
    const r = await processEnquiry(valid, f.deps);
    assert.equal(r.ok, true);
    assert.equal(r.outcome, "saved");
    assert.ok(r.ok && r.lead, "saved → a lead");
    assert.equal(f.saved.length, 1);
    assert.equal(f.saved[0].notified, false);
  });

  test("rate-limited senders are refused before anything is sent or saved", async () => {
    const f = fakes({ limited: true });
    const r = await processEnquiry(valid, f.deps);
    assert.equal(r.ok, false);
    assert.equal(r.outcome, "rate-limited");
    assert.equal(f.saved.length + f.emailed.length, 0);
  });
});

describe("spam guards", () => {
  test("honeypot filled → reported as success, nothing stored or sent", async () => {
    const f = fakes();
    const r = await processEnquiry({ ...valid, website: "http://spam.example" }, f.deps);
    assert.equal(r.ok, true);
    assert.equal(r.outcome, "spam");
    assert.ok(r.ok && !r.lead, "spam is never a lead (no conversion)");
    assert.equal(f.saved.length + f.emailed.length, 0);
  });

  test("submitted faster than a person could → treated as spam", async () => {
    const f = fakes();
    const r = await processEnquiry({ ...valid, startedAt: NOW - (MIN_FILL_MS - 1) }, f.deps);
    assert.equal(r.outcome, "spam");
    assert.equal(f.saved.length, 0);
  });

  test("duplicate submissions: each call saves at most once (no hidden retries)", async () => {
    const f = fakes();
    await processEnquiry(valid, f.deps);
    await processEnquiry(valid, f.deps);
    assert.equal(f.saved.length, 2, "two explicit submissions → two records, never more");
  });
});
