import type { Metadata } from "next";
import { getEditorialVideos, getInsights } from "@/lib/content";
import { PageIntro } from "@/components/layout/PageIntro";
import { ArticleIndex } from "@/components/insights/ArticleIndex";
import { VideoGallery } from "@/components/video/VideoGallery";
import { getSiteUrl, pageMetadata, videoListLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { CopySections } from "@/components/page/CopySections";
import { EXPLORE_TOPICS } from "@/lib/content/page-copy";

const SUBTITLE = "Perspectives, conversations, and ideas shaping business, entrepreneurship, leadership, and growth.";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/editorial-insights" });
}

const CATEGORIES = [
  { value: "editorial" as const, label: "Editorials" },
  { value: "business" as const, label: "Business" },
  { value: "entrepreneurship" as const, label: "Entrepreneurship" },
  { value: "leadership" as const, label: "Leadership" },
  { value: "innovation" as const, label: "Innovation" },
  { value: "interview" as const, label: "Interviews" },
];

/** The blog: every published article (CMS: Blogs), then YouTube editorials (CMS: Editorial Insights). Players load only when a video is played. */
export default async function EditorialInsightsPage() {
  const [articles, videos, siteUrl] = await Promise.all([getInsights(), getEditorialVideos(), getSiteUrl()]);
  return (
    <>
      <Breadcrumbs items={[{ name: "Editorial Insights", path: "/editorial-insights" }]} />
      <JsonLd data={videoListLd(siteUrl, "/editorial-insights", videos)} />
      <section className="section-y pb-0">
        <div className="container-site">
          <PageIntro label="Editorials · Commentary · Interviews" title="Editorial Insights" intro={SUBTITLE} />
        </div>
      </section>
      {articles.length > 0 && (
        <section className="section-y pb-0">
          <div className="container-site">
            {/* The list needs no article bodies — keep them out of the client payload. */}
            <ArticleIndex articles={articles.map((a) => ({ ...a, body: undefined }))} />
          </div>
        </section>
      )}
      <section className="section-y">
        <div className="container-site">
          <VideoGallery
            videos={videos}
            categories={CATEGORIES}
            allTitle="The Collection"
            emptyText="Editorial videos will appear here once they are published."
            showDescriptions
          />
        </div>
      </section>
      <CopySections sections={[EXPLORE_TOPICS]} location="editorial_insights" />
    </>
  );
}
