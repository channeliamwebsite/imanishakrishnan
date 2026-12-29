import type { Metadata } from "next";
import { getEditorialVideos, getHomeContent, getSiteSettings, getSocialLinks } from "@/lib/content";
import { resolveSiteUrl } from "@/lib/site-url";
import { pageMetadata, siteGraph } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Hero } from "@/components/home/Hero";
import { HashScroll } from "@/components/home/HashScroll";
import { ImpactStats } from "@/components/home/ImpactStats";
import { AboutSection } from "@/components/home/AboutSection";
import { WorkSection } from "@/components/home/WorkSection";
import { MediaSection } from "@/components/home/MediaSection";
import { PhilosophySection } from "@/components/home/PhilosophySection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { EditorialSection } from "@/components/home/EditorialSection";
import { InsightsSection } from "@/components/home/InsightsSection";
import { CopySections } from "@/components/page/CopySections";
import { HOME, LINKS, WORK_WITH_NISHA_HOME, homeTimeline } from "@/lib/content/page-copy";
import { siteSettings as fallbackSettings } from "@/lib/content/placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteSettings();
  return pageMetadata({ description: seo.description, path: "/" });
}

export default async function HomePage() {
  const [content, editorials, { sections, seo }, socialLinks] = await Promise.all([
    getHomeContent(),
    getEditorialVideos(),
    getSiteSettings(),
    getSocialLinks(),
  ]);

  // Heading, introduction and buttons come from the page copy; photograph, tagline and location from the CMS.
  const hero = {
    ...content.hero,
    name: HOME.name,
    identity: HOME.identity,
    description: HOME.intro,
    primaryCta: { ...content.hero.primaryCta, label: LINKS.bookAppointment.label, link: LINKS.bookAppointment.href },
    secondaryCta: { label: LINKS.advisory.label, url: LINKS.advisory.href },
  };

  // Structured data (WebSite, Person, Organization) from published content only.
  const graph = siteGraph({ siteUrl: resolveSiteUrl(seo.siteUrl), hero: content.hero, description: seo.description, socialLinks });

  return (
    <>
      <JsonLd data={graph} />
      <HashScroll />
      <Hero content={hero} />
      <ImpactStats items={content.statistics} />
      <AboutSection content={content.about} timeline={homeTimeline(content.timeline)} />
      <WorkSection items={content.work} copy={sections.work} />
      <CopySections sections={[WORK_WITH_NISHA_HOME]} location="home_work_with_nisha" />
      <MediaSection items={content.mediaFeatures} copy={sections.media} />
      <PhilosophySection content={content.philosophy} />
      <TestimonialsSection copy={sections.testimonials ?? fallbackSettings.sections.testimonials!} />
      <EditorialSection videos={editorials} />
      {/* The articles section is the blog; the videos above are Editorial Insights. */}
      <InsightsSection items={content.insights} copy={{ ...sections.insights, label: "From the Blog", heading: "Latest Articles" }} />
    </>
  );
}
