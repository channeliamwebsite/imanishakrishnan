import type { Metadata } from "next";
import { getPressArticles } from "@/lib/content";
import { PageIntro } from "@/components/layout/PageIntro";
import { PressGallery } from "@/components/press/PressGallery";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { MEDIA } from "@/lib/content/page-copy";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/media" });
}

/** Published press articles (CMS: Media & Press). */
export default async function MediaPage() {
  const articles = await getPressArticles();
  return (
    <>
      <Breadcrumbs items={[{ name: "Media Coverage & Press", path: "/media" }]} />
      <section className="section-y pb-0">
        <div className="container-site">
          <PageIntro label="Media & Press" title={MEDIA.heading} intro={MEDIA.intro} />
        </div>
      </section>
      <section className="section-y">
        <div className="container-site">
          <PressGallery articles={articles} />
        </div>
      </section>
    </>
  );
}
