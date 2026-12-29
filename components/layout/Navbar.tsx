"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Link as NavLink } from "@/types/content";
import { cn } from "@/lib/cn";
import { cta as ctaAttrs, nav, track } from "@/lib/analytics";

type NavbarProps = {
  siteName: string;
  /** From siteSettings.navigation — adding a section (e.g. Speaking) never requires editing this component. */
  links: NavLink[];
  cta: NavLink;
};

export function Navbar({ siteName, links, cta }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The menu panel only exists below 1280px: close it if the window grows past that, so the page
  // is never left scroll-locked behind a hidden panel.
  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onChange = () => desktop.matches && setOpen(false);
    // Both: some environments resize without a media-query "change" event.
    desktop.addEventListener("change", onChange);
    window.addEventListener("resize", onChange);
    return () => {
      desktop.removeEventListener("change", onChange);
      window.removeEventListener("resize", onChange);
    };
  }, [open]);

  // Lock page scroll while the mobile menu is open. The lock itself is CSS (globals.css,
  // html[data-menu-open]) and applies only below 1280px — where the menu exists — so a desktop-width
  // window is never left scroll-locked, even if a resize event is missed.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-menu-open", open);
    return () => document.documentElement.removeAttribute("data-menu-open");
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b backdrop-blur-md transition-[border-color,background-color,box-shadow] duration-300",
          scrolled ? "hairline bg-background/90 shadow-[0_1px_16px_rgba(28,26,26,0.05)]" : "border-transparent bg-background",
        )}
      >
        <nav className="container-site flex h-nav items-center justify-between gap-6" aria-label="Primary">
          <Link
            href="/"
            {...nav("header")}
            className="shrink-0 font-display text-[1.1875rem] font-bold leading-none tracking-[-0.025em] text-foreground sm:text-[1.3125rem]"
          >
            {siteName}
          </Link>

          {/* ≥1280: the full menu and the CONNECT button together. Below that the menu button is used —
              the inline links and the button do not both fit, and Connect must never be unreachable. */}
          <ul className="hidden items-center xl:ml-10 xl:mr-auto xl:flex xl:gap-6 2xl:gap-8">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  {...nav("header")}
                  className="type-nav relative py-2 text-foreground/75 transition-colors hover:text-burgundy after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-burgundy after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <Link
            href={cta.href}
            {...ctaAttrs("connect", "header")}
            className="type-button group hidden h-11 shrink-0 items-center gap-2.5 rounded-ui bg-burgundy px-5 text-white transition-colors duration-300 hover:bg-foreground xl:inline-flex"
          >
            {cta.label}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>

          <button
            type="button"
            onClick={() => {
              track(open ? "mobile_menu_close" : "mobile_menu_open");
              setOpen((v) => !v);
            }}
            className="relative -mr-2 grid size-11 place-items-center xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span
              className={cn(
                "absolute h-px w-6 bg-foreground transition-transform duration-300",
                open ? "rotate-45" : "-translate-y-[5px]",
              )}
            />
            <span
              className={cn(
                "absolute h-px w-6 bg-foreground transition-transform duration-300",
                open ? "-rotate-45" : "translate-y-[5px]",
              )}
            />
          </button>
        </nav>
      </header>

      {/* Rendered outside <header>: its backdrop-filter would otherwise trap this fixed panel. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 top-nav bottom-0 z-40 overflow-y-auto bg-background xl:hidden"
          >
            <ul className="container-site flex flex-col pt-4">
              {links.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.4 }}
                  className="border-b hairline"
                >
                  <Link
                    href={link.href}
                    {...nav("mobile_menu")}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-4 font-display text-[1.25rem] font-semibold leading-tight tracking-[-0.015em] text-foreground"
                  >
                    {link.label}
                    <ArrowRight className="size-4 text-burgundy" aria-hidden />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="container-site py-8">
              <Link
                href={cta.href}
                {...ctaAttrs("connect", "mobile_menu")}
                onClick={() => setOpen(false)}
                className="type-button flex h-12 items-center justify-center gap-3 rounded-ui bg-burgundy text-white"
              >
                {cta.label}
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
