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
  { label: "Awards & Recognition", href: "/awards" },
  { label: "Media & Press", href: "/media" },
  { label: "Videos", href: "/videos" },
  { label: "Editorial Insights", href: "/editorial-insights" },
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
 * Site footer: a "Let's Start a Conversation" call to action, then brand, Explore and Get in Touch
 * columns, and the copyright and legal links. Social profiles come from the CMS (Admin → Social
 * links); the email from Admin → Settings → Footer, else the enquiry address.
 */
export function Footer({ settings, socialLinks }: FooterProps) {
  const { footer, siteName, roles } = settings;
  const email = footer.contactEmail || ENQUIRY_CONTACT_EMAIL;
  const profiles = profileLinks(socialLinks);
  const legalLinks = [
    ...footer.legalLinks,
    ...LEGAL_LINKS.filter((page) => !footer.legalLinks.some((link) => link.href === page.href)),
  ];

  return (
    <footer id={SECTION_IDS.contact} className="bg-burgundy-deep text-white">
      {/* ── Call to action ── */}
      <div className="container-site">
        <div className="grid gap-8 border-b border-white/15 py-[clamp(3rem,6vw,5rem)] lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <p className="type-caps flex items-center gap-4 text-[0.75rem] text-white/60">
              Connect
              <span aria-hidden className="block h-px w-10 bg-white/30" />
            </p>
            <h2 className="mt-5 font-display text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.08] text-white">
              Let&rsquo;s Start a Conversation.
            </h2>
            <p className="type-body mt-4 max-w-[34rem] text-white/75">
              Have an idea, an opportunity, or a collaboration in mind? Let&rsquo;s connect.
            </p>
          </div>
          <div className="lg:col-span-4 lg:flex lg:justify-end">
            <Link
              href={CONNECT_PATH}
              {...cta("connect", "footer_cta")}
              className="type-button group inline-flex h-12 items-center gap-3 bg-background px-7 text-burgundy-deep transition-colors duration-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Connect with Nisha
              <ArrowRight className={`size-3.5 ${arrowNudge}`} aria-hidden />
            </Link>
          </div>
        </div>

        {/* ── Brand · Explore · Get in touch ── */}
        <div className="grid gap-12 py-[clamp(2.75rem,4vw,3.5rem)] md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1.2fr] lg:gap-grid">
          <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1">
            <p className="font-display text-[1.625rem] font-semibold leading-none">{siteName}</p>
            <p className="type-small flex flex-wrap items-center gap-x-3 text-[0.9375rem] text-white/60">
              {roles.map((role, i) => (
                <Fragment key={role}>
                  {i > 0 && <span aria-hidden>·</span>}
                  <span>{role}</span>
                </Fragment>
              ))}
            </p>
            <p className="type-body mt-2 max-w-[24rem] text-white/80">{footer.description}</p>
          </div>

          <nav aria-label="Explore">
            <p className="type-caps mb-5 text-[0.75rem] text-white/60">Explore</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 md:grid-cols-1">
              {EXPLORE.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    {...nav("footer")}
                    className="type-ui text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="type-caps mb-5 text-[0.75rem] text-white/60">Get in Touch</p>
            <a
              href={`mailto:${email}`}
              {...cta("email", "footer")}
              className="type-body inline-flex items-center gap-3 break-all text-white transition-colors hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Mail className="size-4 shrink-0 text-white/70" strokeWidth={1.5} aria-hidden />
              {email}
            </a>
            <div className="mt-4">
              <Link
                href={CONNECT_PATH}
                {...cta("send_enquiry", "footer")}
                className="type-small group inline-flex items-center gap-3 text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Send an enquiry
                <ArrowRight className={`size-4 ${arrowNudge}`} aria-hidden />
              </Link>
            </div>

            {profiles.length > 0 && (
              <ul className="mt-7 flex flex-wrap items-center gap-3" aria-label="Social profiles">
                {profiles.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      {...cta(`social_${social.platform}`, "footer")}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Nisha Krishnan on ${social.name} (opens in a new tab)`}
                      title={social.name}
                      className="grid size-11 place-items-center rounded-full border border-white/25 text-white/85 transition-colors duration-300 hover:border-white hover:bg-white hover:text-burgundy-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <SocialIcon platform={social.platform} className="size-[1.125rem]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Copyright · legal ── */}
        <div className="flex flex-col gap-3 border-t border-white/15 py-5 md:flex-row md:items-center md:justify-between">
          <p className="type-small text-[0.875rem] text-white/65">{footer.copyright}</p>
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
                    className="type-ui text-[0.875rem] text-white/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
