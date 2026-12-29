import type { Metadata } from "next";
import { getInsights } from "@/lib/content";
import { PageIntro } from "@/components/layout/PageIntro";
import { ArticleIndex } from "@/components/insights/ArticleIndex";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { CopySections } from "@/components/page/CopySections";
import { EXPLORE_TOPICS } from "@/lib/content/page-copy";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/blog" });
}

/** Every published article (CMS: Articles). Their addresses stay /insights/{slug}. */
export default async function BlogPage() {
  const articles = await getInsights();
  return (
    <>
      <Breadcrumbs items={[{ name: "Blog", path: "/blog" }]} />
      <section className="section-y pb-0">
        <div className="container-site">
          <PageIntro label="Articles · Perspectives" title="Blog" intro="Articles on business, startups, storytelling, media and Kerala’s economy." />
        </div>
      </section>
      <section className="section-y">
        <div className="container-site">
          {articles.length > 0 ? (
            // The list needs no article bodies: keep them out of the client payload.
            <ArticleIndex articles={articles.map((a) => ({ ...a, body: undefined }))} />
          ) : (
            <p className="type-small text-muted">New articles will be published here soon.</p>
          )}
        </div>
      </section>
      <CopySections sections={[EXPLORE_TOPICS]} location="blog" />
    </>
  );
}
