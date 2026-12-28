import type { Metadata } from "next";
import { getVideos } from "@/lib/content";
import { PageIntro } from "@/components/layout/PageIntro";
import { VideoGallery } from "@/components/video/VideoGallery";
import { getSiteUrl, pageMetadata, videoListLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { CopySections } from "@/components/page/CopySections";
import { VIDEOS_CLOSING } from "@/lib/content/page-copy";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/videos" });
}

/** Published YouTube videos (CMS: Video Gallery). Players load only when a video is played. */
export default async function VideosPage() {
  const [videos, siteUrl] = await Promise.all([getVideos(), getSiteUrl()]);
  return (
    <>
      <Breadcrumbs items={[{ name: "Videos", path: "/videos" }]} />
      <JsonLd data={videoListLd(siteUrl, "/videos", videos)} />
      <section className="section-y pb-0">
        <div className="container-site">
          <PageIntro label="Video Gallery" title="Watch & Listen" intro="Conversations, ideas, and moments worth sharing." />
        </div>
      </section>
      <section className="section-y">
        <div className="container-site">
          <VideoGallery videos={videos} showDescriptions />
        </div>
      </section>
      <CopySections sections={[VIDEOS_CLOSING]} location="videos" />
    </>
  );
}
