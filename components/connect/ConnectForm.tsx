"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { cn } from "@/lib/cn";
import { ENQUIRY_CATEGORIES, ENQUIRY_CATEGORY_VALUES, ENQUIRY_CONTACT_EMAIL, enquirySchema, fieldErrorsFrom, type Enquiry, type EnquiryCategory } from "@/lib/enquiries";
import { submitEnquiry } from "@/app/(site)/connect/actions";
import { Reveal } from "@/components/ui/Reveal";
import { track } from "@/lib/analytics";
import { SectionHeading } from "@/components/ui/SectionHeading";

type Fields = { name: string; email: string; organisation: string; phone: string; profileUrl: string; message: string };
type FieldErrors = Partial<Record<keyof Enquiry, string>>;

const EMPTY: Fields = { name: "", email: "", organisation: "", phone: "", profileUrl: "", message: "" };

const num = (n: number) => String(n).padStart(2, "0");

/**
 * /connect: the six enquiry types as selectable cards, and the enquiry form. Choosing a card
 * selects that category in the form and moves to it. Submissions go to the submitEnquiry server
 * action (validated again on the server, saved for Admin → Enquiries, emailed when configured).
 * The same schema checks the form first for instant feedback; focus moves to the first invalid
 * field. GTM events (lib/analytics.ts — no personal data, only the form name, category and field
 * names): contact_topic_select, contact_form_start, contact_form_submit (attempt),
 * contact_form_error (validation / server / network) and contact_form_success — once per page view,
 * only after the server confirmed the enquiry was saved (mapped to GA4 generate_lead in GTM).
 */
/** Order in which fields appear — the first invalid one receives focus. */
const FIELD_ORDER = ["name", "email", "organisation", "phone", "profileUrl", "category", "message", "consent"] as const;
export function ConnectForm() {
  const router = useRouter();
  const [category, setCategory] = useState<EnquiryCategory | "">("");
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const startedAt = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const formEl = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  /** Guards against double submission even before React re-renders the disabled button. */
  const submitting = useRef(false);
  const started = useRef(false);
  /** contact_form_success is sent at most once per page view. */
  const leadTracked = useRef(false);
  const completed = useRef(false);
  const id = useId();

  /** First interaction with the form — once per page view. */
  const markStarted = () => {
    if (started.current) return;
    started.current = true;
    track("contact_form_start", { form_name: "connect" });
  };

  /** Move focus to the first field with an error (in reading order). */
  const focusFirstError = (fieldErrors: FieldErrors) => {
    const first = FIELD_ORDER.find((f) => fieldErrors[f]);
    if (!first) return;
    const el = formEl.current?.querySelector<HTMLElement>(first === "consent" ? 'input[type="checkbox"]' : `[name="${first}"]`);
    el?.focus();
  };

  // Runs each time the page is shown: Next.js keeps a visited page and its state in memory.
  useEffect(() => {
    startedAt.current = Date.now();
    // Links such as "Book Nisha to Speak" arrive with the topic chosen: /connect?topic=speaking.
    const topic = ENQUIRY_CATEGORY_VALUES.find((c) => c === new URLSearchParams(window.location.search).get("topic"));
    const timer = topic ? window.setTimeout(() => setCategory(topic), 0) : undefined;
    return () => {
      window.clearTimeout(timer);
      if (!completed.current) return;
      // A sent enquiry is finished: coming back shows an empty form, not the old confirmation.
      completed.current = false;
      leadTracked.current = false;
      started.current = false;
      setSent(false);
      setFields(EMPTY);
      setConsent(false);
      setCategory("");
    };
  }, []);

  // The form (and its focused button) is replaced by the confirmation — move focus there so it is announced.
  useEffect(() => {
    if (sent) successRef.current?.focus();
  }, [sent]);

  const choose = (value: EnquiryCategory) => {
    setCategory(value);
    setErrors((e) => ({ ...e, category: undefined }));
    track("contact_topic_select", { form_name: "connect", enquiry_category: value });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    nameRef.current?.focus({ preventScroll: true });
  };

  const set = (key: keyof Fields) => (value: string) => {
    setFields((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    setFormError(null);
    const payload = { ...fields, category, consent };

    // Instant feedback with the same schema the server enforces (the server validates again).
    const check = enquirySchema.safeParse(payload);
    if (!check.success) {
      const fieldErrors = fieldErrorsFrom(check.error.issues);
      setErrors(fieldErrors);
      setFormError("Please check the highlighted fields.");
      track("contact_form_error", { form_name: "connect", error_type: "validation", error_fields: Object.keys(fieldErrors).join(",") });
      focusFirstError(fieldErrors);
      return;
    }

    submitting.current = true;
    track("contact_form_submit", { form_name: "connect", enquiry_category: category });
    startTransition(async () => {
      try {
        const result = await submitEnquiry({ ...payload, website: honeypot.current?.value, startedAt: startedAt.current });
        if (result.ok) {
          setSent(true);
          completed.current = true;
          if (result.lead && !leadTracked.current) {
            leadTracked.current = true;
            track("contact_form_success", { form_name: "connect", enquiry_category: category });
          }
          // The inline confirmation stays visible until the thank-you page has loaded.
          router.push("/connect/thank-you");
        } else {
          // Entered values are kept so the visitor can correct and resend.
          setErrors(result.fieldErrors ?? {});
          setFormError(result.error);
          track("contact_form_error", { form_name: "connect", error_type: result.fieldErrors ? "validation" : "server" });
          if (result.fieldErrors) focusFirstError(result.fieldErrors);
        }
      } catch {
        setFormError(`Your enquiry could not be sent just now. Please try again in a moment, or email ${ENQUIRY_CONTACT_EMAIL} directly.`);
        track("contact_form_error", { form_name: "connect", error_type: "network" });
      } finally {
        submitting.current = false;
      }
    });
  };

  return (
    <>
      {/* ── What would you like to connect about? ── */}
      <section id="topics" className="pb-section">
        <div className="container-site section-rule">
          <div className="animate-rise">
            <SectionHeading label="Enquiries" title="What Would You Like to Connect About?" />
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ENQUIRY_CATEGORIES.map((c, i) => {
              const selected = category === c.value;
              return (
                <li key={c.value}>
                  <button
                    type="button"
                    onClick={() => choose(c.value)}
                    aria-pressed={selected}
                    className={cn(
                      "group flex h-full w-full flex-col rounded-card border p-6 text-left transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy",
                      selected ? "border-burgundy bg-burgundy/[0.06]" : "border-foreground/15 bg-white/30 hover:border-burgundy/60",
                    )}
                  >
                    <span className="flex items-center justify-between">
                      <span className="type-figure text-lg text-burgundy/70">{num(i + 1)}</span>
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-7 place-items-center rounded-full border transition-colors",
                          selected ? "border-burgundy bg-burgundy text-white" : "border-rose/50 text-transparent group-hover:text-burgundy/50",
                        )}
                      >
                        <Check className="size-3.5" />
                      </span>
                    </span>
                    <span className="type-h4 mt-5 text-foreground">{c.label}</span>
                    <span className="type-small mt-2 text-foreground/70">{c.description}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="type-small mt-6 text-muted">
            Strategic business advisory is offered through{" "}
            <Link href="/work/strategic-business-advisory" className="text-burgundy underline underline-offset-4">
              Channeliam Strategic Business Advisory
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ── The enquiry form ── */}
      <section id="enquiry" className="pb-section">
        <div ref={formRef} className="container-site section-rule scroll-mt-[var(--nav-height)] grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <SectionHeading label="Start a Conversation" title="Send an Enquiry" />
            <p className="type-body text-foreground/75">
              Share a few details and your message. Every enquiry is read and directed to the right conversation.
            </p>
            <div className="mt-8 border-l-2 border-burgundy pl-5">
              <p className="type-caps text-[0.75rem] text-rose">Prefer email?</p>
              <a
                href={`mailto:${ENQUIRY_CONTACT_EMAIL}`}
                className="type-body mt-2 inline-flex items-center gap-2 text-burgundy underline-offset-4 hover:underline"
              >
                <Mail className="size-4" aria-hidden /> {ENQUIRY_CONTACT_EMAIL}
              </a>
            </div>
          </Reveal>

          <div className="lg:col-span-8">
            {sent ? (
              <div ref={successRef} tabIndex={-1} role="status" className="border border-burgundy/30 focus:outline-none bg-burgundy/[0.04] p-8 sm:p-10">
                <span aria-hidden className="grid size-11 place-items-center rounded-full bg-burgundy text-white">
                  <Check className="size-5" />
                </span>
                <h3 className="type-h3 mt-6 text-foreground">Thank you — your enquiry has been sent.</h3>
                <p className="type-body mt-3 text-foreground/75">
                  We&rsquo;ll reply to <span className="text-foreground">{fields.email}</span> as soon as possible.
                </p>
              </div>
            ) : (
              <form ref={formEl} onSubmit={submit} onFocusCapture={markStarted} onInputCapture={markStarted} noValidate className="grid gap-6 sm:grid-cols-2" aria-describedby={formError ? `${id}-error` : undefined}>
                <Field id={`${id}-name`} label="Name" required error={errors.name}>
                  <input
                    ref={nameRef}
                    id={`${id}-name`}
                    name="name"
                    autoComplete="name"
                    value={fields.name}
                    onChange={(e) => set("name")(e.target.value)}
                    className={inputClass(errors.name)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? `${id}-name-error` : undefined}
                    maxLength={120}
                    required
                  />
                </Field>
                <Field id={`${id}-email`} label="Email" required error={errors.email}>
                  <input
                    id={`${id}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={fields.email}
                    onChange={(e) => set("email")(e.target.value)}
                    className={inputClass(errors.email)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? `${id}-email-error` : undefined}
                    maxLength={200}
                    required
                  />
                </Field>
                <Field id={`${id}-org`} label="Organisation" error={errors.organisation}>
                  <input
                    id={`${id}-org`}
                    name="organisation"
                    autoComplete="organization"
                    value={fields.organisation}
                    onChange={(e) => set("organisation")(e.target.value)}
                    className={inputClass(errors.organisation)}
                    aria-invalid={!!errors.organisation}
                    aria-describedby={errors.organisation ? `${id}-org-error` : undefined}
                    maxLength={160}
                  />
                </Field>
                <Field id={`${id}-phone`} label="Phone" error={errors.phone}>
                  <input
                    id={`${id}-phone`}
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={fields.phone}
                    onChange={(e) => set("phone")(e.target.value)}
                    className={inputClass(errors.phone)}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? `${id}-phone-error` : undefined}
                    maxLength={40}
                  />
                </Field>
                <Field id={`${id}-profile`} label="Website or LinkedIn" error={errors.profileUrl} wide>
                  <input
                    id={`${id}-profile`}
                    name="profileUrl"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    placeholder="https://"
                    value={fields.profileUrl}
                    onChange={(e) => set("profileUrl")(e.target.value)}
                    className={inputClass(errors.profileUrl)}
                    aria-invalid={!!errors.profileUrl}
                    aria-describedby={errors.profileUrl ? `${id}-profile-error` : undefined}
                    maxLength={300}
                  />
                </Field>
                <Field id={`${id}-category`} label="I would like to connect about" required error={errors.category} wide>
                  <select
                    id={`${id}-category`}
                    name="category"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value as EnquiryCategory);
                      setErrors((er) => ({ ...er, category: undefined }));
                    }}
                    className={inputClass(errors.category)}
                    aria-invalid={!!errors.category}
                    aria-describedby={errors.category ? `${id}-category-error` : undefined}
                    required
                  >
                    <option value="" disabled>
                      Choose a topic
                    </option>
                    {ENQUIRY_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id={`${id}-message`} label="Message" required error={errors.message} wide>
                  <textarea
                    id={`${id}-message`}
                    name="message"
                    rows={6}
                    value={fields.message}
                    onChange={(e) => set("message")(e.target.value)}
                    className={cn(inputClass(errors.message), "h-auto py-3")}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? `${id}-message-error` : undefined}
                    maxLength={5000}
                    placeholder="Tell us a little about what brings you here."
                    required
                  />
                </Field>

                {/* Honeypot: hidden from people and assistive technology; bots that fill it are ignored. */}
                <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Website
                    <input ref={honeypot} name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        setErrors((er) => ({ ...er, consent: undefined }));
                      }}
                      className="mt-1 size-4 shrink-0 accent-burgundy"
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? `${id}-consent-error` : undefined}
                    />
                    <span className="type-small text-foreground/80">
                      I agree that my details may be used to respond to this enquiry, as described in the{" "}
                      <Link href="/privacy" className="text-burgundy underline underline-offset-4">
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.consent && (
                    <p id={`${id}-consent-error`} className="type-meta mt-2 text-burgundy">
                      {errors.consent}
                    </p>
                  )}
                </div>

                {formError && (
                  <p id={`${id}-error`} role="alert" className="type-small border-l-2 border-burgundy pl-4 text-burgundy sm:col-span-2">
                    {formError}
                  </p>
                )}

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    disabled={pending}
                    className="type-button group inline-flex h-12 items-center gap-3 rounded-ui bg-burgundy px-7 text-white transition-colors duration-300 hover:bg-foreground disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
                  >
                    {pending ? "Sending…" : "Send Enquiry"}
                    <ArrowRight className="size-3.5 transition-transform duration-300 motion-safe:group-hover:translate-x-1" aria-hidden />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

const inputClass = (error?: string) =>
  cn(
    "type-body h-12 w-full rounded-ui border bg-white px-4 text-foreground transition-colors placeholder:text-muted/70 focus:border-burgundy focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/25",
    error ? "border-burgundy" : "border-foreground/20",
  );

function Field({
  id,
  label,
  required,
  error,
  wide,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn(wide && "sm:col-span-2")}>
      <label htmlFor={id} className="type-caps mb-2 block text-[0.75rem] text-foreground/75">
        {label}
        {required ? <span className="text-burgundy"> *</span> : <span className="normal-case text-muted"> (optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="type-meta mt-2 text-burgundy">
          {error}
        </p>
      )}
    </div>
  );
}
