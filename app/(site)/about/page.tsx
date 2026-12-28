import type { Metadata } from "next";
import { getAbout, getEcosystemEvents, getEcosystemPage, getTimeline } from "@/lib/content";
import { profile as fallbackProfile } from "@/lib/content/profile";
import { ProfileView } from "@/components/about/ProfileView";
import { getSiteUrl, pageMetadata, profilePageLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const fallbackPage = fallbackProfile.page!;

export async function generateMetadata(): Promise<Metadata> {
  const about = await getAbout();
  return pageMetadata({
    path: "/about",
    image: about.profile?.intro?.image,
    type: "profile",
  });
}

/**
 * The full profile (from about/main → profile, falling back to the approved workbook content).
 * Long-form material that would overcrowd the homepage: detailed bio, all milestones with
 * descriptions, the areas of expertise and the leadership philosophy.
 */
export default async function AboutPage() {
  const [about, timeline, ecosystemPage, ecosystemEvents, siteUrl] = await Promise.all([
    getAbout(),
    getTimeline(),
    getEcosystemPage(),
    getEcosystemEvents(),
    getSiteUrl(),
  ]);
  const profile = about.profile ?? fallbackProfile;
  return (
    <>
      <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
      <JsonLd data={profilePageLd(siteUrl, profile.intro?.image?.url)} />
      <ProfileView
      profile={profile}
      page={profile.page ?? fallbackPage}
      timeline={timeline}
      ecosystem={{ about: ecosystemPage.about, events: ecosystemEvents }}
      />
    </>
  );
}
