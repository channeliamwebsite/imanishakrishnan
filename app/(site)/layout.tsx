import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getSiteSettings, getSocialLinks } from "@/lib/content";
import { GoogleTagManager } from "@/components/analytics/GoogleTagManager";
import { ClickEvents } from "@/components/analytics/ClickEvents";
import { CONNECT_PATH } from "@/lib/sections";

/** The old contact anchor (the footer) — "Connect" and "Contact" links now open the /connect page. */
const toConnectPage = <T extends { href: string }>(link: T): T =>
  /^\/?#contact$/.test(link.href) ? { ...link, href: CONNECT_PATH } : link;

/**
 * Editorial Insights (videos) and the Blog (articles) are separate pages, each with its own menu item,
 * whatever the CMS menu lists: an old "Insights" link to the homepage section becomes Editorial Insights,
 * and Blog is added right after Editorial Insights.
 */
const withBlog = <T extends { label: string; href: string }>(loaded: T[]): T[] => {
  const hasEditorial = loaded.some((l) => l.href === "/editorial-insights");
  const links = loaded.map((l) =>
    !hasEditorial && /^\/?#insights$/.test(l.href) ? { ...l, label: "Editorial Insights", href: "/editorial-insights" } : l,
  );
  const i = links.findIndex((l) => l.href === "/editorial-insights");
  if (i < 0 || links.some((l) => l.href === "/blog")) return links;
  return [...links.slice(0, i + 1), { ...links[i], label: "Blog", href: "/blog" }, ...links.slice(i + 1)];
};

/** Public website chrome. The admin (app/admin) has its own layout and never renders this. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [loaded, socialLinks] = await Promise.all([getSiteSettings(), getSocialLinks()]);
  const settings = { ...loaded, connectCta: toConnectPage(loaded.connectCta), navigation: withBlog(loaded.navigation.map(toConnectPage)) };

  return (
    <>
      <Navbar siteName={settings.siteName} links={settings.navigation} cta={settings.connectCta} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} socialLinks={socialLinks} />
      {/* Google Tag Manager — public pages only, loaded once for the whole site layout. */}
      <GoogleTagManager />
      <ClickEvents />
    </>
  );
}
