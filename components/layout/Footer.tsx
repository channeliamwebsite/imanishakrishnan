import Link from "next/link";
import { Fragment } from "react";
import { ArrowRight, Mail } from "lucide-react";
import type { SiteSettings, SocialLink, SocialPlatform } from "@/types/content";
import { CONNECT_PATH, SECTION_IDS } from "@/lib/sections";
import { ENQUIRY_CONTACT_EMAIL } from "@/lib/enquiries";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { LEGAL_LINKS } from "@/lib/content/legal";
import { cta, nav } from "@/lib/analytics";

type FooterProps = {
  settings: SiteSettings;
  socialLinks: SocialLink[];
};

/** The main pages, for the Explore column. */
const EXPLORE = [
  { label: "About", href: "/about" },
  { label: "Speaking", href: "/speaking" },
  { label: "Awards & Recognition", href: "/awards" },
  { label: "Media & Press", href: "/media" },
  { label: "Videos", href: "/videos" },
  { label: "Editorial Insights", href: "/editorial-insights" },
  { label: "Blog", href: "/blog" },
  { label: "Ecosystem Enabler", href: "/ecosystem-enabler" },
];

const PLATFORM_NAMES: Record<Exclude<SocialPlatform, "email">, string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
  x: "X",
};
const PLATFORM_HOSTS: Record<Exclude<SocialPlatform, "email">, RegExp> = {
  linkedin: /(^|\.)linkedin\.com$/,
  instagram: /(^|\.)instagram\.com$/,
  youtube: /(^|\.)(youtube\.com|youtu\.be)$/,
  facebook: /(^|\.)(facebook\.com|fb\.com)$/,
  x: /(^|\.)(x\.com|twitter\.com)$/,
};

/**
 * Only real profile links: https, on the platform's own domain and pointing at a profile (not the
 * platform's homepage). Email entries are left out — the contact email is shown separately.
 */
export function profileLinks(links: SocialLink[]) {
  return links.flatMap((link) => {
    if (link.platform === "email") return [];
    try {
      const url = new URL(link.url);
      const ok = url.protocol === "https:" && PLATFORM_HOSTS[link.platform].test(url.hostname) && url.pathname.replace(/\/+$/, "") !== "";
      return ok ? [{ ...link, name: PLATFORM_NAMES[link.platform] }] : [];
    } catch {
      return [];
    }
  });
}

const arrowNudge = "transition-transform duration-300 ease-editorial motion-safe:group-hover:translate-x-1";

/**
 * Site footer, kept compact: a "Let's Start a Conversation" call to action (text left, button right
 * on desktop), then brand, Explore and Contact columns, and a one-line copyright and legal bar.
 * Social profiles come from the CMS (Admin → Social links); the email from Admin → Settings →
 * Footer, else the enquiry address.
 */
export function Footer({ settings, socialLinks }: FooterProps) {
  const { footer, siteName, roles } = settings;
  const email = footer.contactEmail || ENQUIRY_CONTACT_EMAIL;
  const profiles = profileLinks(socialLinks);
  const legalLinks = [
    ...footer.legalLinks,
    ...LEGAL_LINKS.filter((page) => !footer.legalLinks.some((link) => link.href === page.href)),
  ];
  const heading = "type-caps mb-4 text-[0.75rem] text-white/60";
  const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <footer id={SECTION_IDS.contact} className="bg-burgundy-deep text-white">
      <div className="container-site">
        {/* ── Call to action ── */}
        <div className="flex flex-col gap-6 border-b border-white/15 py-[clamp(2.25rem,3.5vw,2.75rem)] lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-[40rem]">
            <p className="type-caps flex items-center gap-4 text-[0.75rem] text-white/60">
              Connect
              <span aria-hidden className="block h-px w-10 bg-white/30" />
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] font-medium leading-[1.1] text-white">
              Let&rsquo;s Start a Conversation.
            </h2>
            <p className="type-body mt-3 text-white/75">
              Have an idea, an opportunity, or a collaboration in mind? Let&rsquo;s connect.
            </p>
          </div>
          <Link
            href={CONNECT_PATH}
            {...cta("connect", "footer_cta")}
            className="type-button group inline-flex h-12 shrink-0 items-center gap-3 self-start bg-background px-7 text-burgundy-deep transition-colors duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:self-center"
          >
            Connect with Nisha
            <ArrowRight className={`size-3.5 ${arrowNudge}`} aria-hidden />
          </Link>
        </div>

        {/* ── Brand · Explore · Contact ── */}
        <div className="grid gap-x-12 gap-y-8 py-[clamp(2rem,3.5vw,2.75rem)] sm:grid-cols-[auto_1fr] lg:grid-cols-[1.2fr_auto_1fr]">
          <div className="flex flex-col gap-2.5 sm:col-span-2 lg:col-span-1">
            <p className="font-display text-[1.5rem] font-semibold leading-none">{siteName}</p>
            <p className="type-small flex flex-wrap items-center gap-x-2.5 text-[0.875rem] text-white/60">
              {roles.map((role, i) => (
                <Fragment key={role}>
                  {i > 0 && <span aria-hidden>·</span>}
                  <span>{role}</span>
                </Fragment>
              ))}
            </p>
            <p className="type-small mt-1 max-w-[22rem] text-white/80">{footer.description}</p>
          </div>

          <nav aria-label="Explore">
            <p className={heading}>Explore</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2 sm:w-max">
              {EXPLORE.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    {...nav("footer")}
                    className={`type-ui text-white/85 underline-offset-4 sm:whitespace-nowrap transition-colors hover:text-white hover:underline ${focusRing}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <p className={heading}>Contact</p>
            <a
              href={`mailto:${email}`}
              {...cta("email", "footer")}
              className={`type-ui inline-flex max-w-full items-center gap-2.5 text-white transition-colors hover:text-white/80 ${focusRing}`}
            >
              <Mail className="size-4 shrink-0 text-white/70" strokeWidth={1.5} aria-hidden />
              <span className="min-w-0 [overflow-wrap:anywhere]">{email}</span>
            </a>
            <div className="mt-2">
              <Link
                href={CONNECT_PATH}
                {...cta("send_enquiry", "footer")}
                className={`type-ui group inline-flex items-center gap-2.5 text-white/85 transition-colors hover:text-white ${focusRing}`}
              >
                Send an enquiry
                <ArrowRight className={`size-3.5 ${arrowNudge}`} aria-hidden />
              </Link>
            </div>

            {profiles.length > 0 && (
              <ul className="mt-5 flex flex-wrap items-center gap-2.5" aria-label="Social profiles">
                {profiles.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      {...cta(`social_${social.platform}`, "footer")}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Nisha Krishnan on ${social.name} (opens in a new tab)`}
                      title={social.name}
                      className={`grid size-10 place-items-center rounded-full border border-white/25 text-white/85 transition-colors duration-300 hover:border-white hover:bg-white hover:text-burgundy-deep ${focusRing}`}
                    >
                      <SocialIcon platform={social.platform} className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Copyright · legal ── */}
        <div className="flex flex-col gap-2 border-t border-white/15 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="type-small text-[0.8125rem] text-white/65">{footer.copyright}</p>
          {legalLinks.length > 0 && (
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {legalLinks.map((link, i) => (
                <li key={link.href} className="flex items-center gap-3">
                  {i > 0 && (
                    <span aria-hidden className="text-white/35">
                      |
                    </span>
                  )}
                  <Link
                    href={link.href}
                    {...nav("footer")}
                    className={`type-ui text-[0.8125rem] text-white/70 transition-colors hover:text-white ${focusRing}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
