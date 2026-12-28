import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getInsightBySlug, getInsights } from "@/lib/content";
import { sanitizeArticleHtml } from "@/lib/content/html";
import { ArticleView } from "@/components/insights/ArticleView";
import { articleLd, getSiteUrl, pageMetadata } from "@/lib/seo";
import { relatedArticles } from "@/lib/insights";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

/** Never a real slug (slugs are lowercase letters, numbers and hyphens). */
const PLACEHOLDER_SLUG = "_none";

/**
 * Published articles are prerendered; new ones render on first request. Cache Components needs at
 * least one param, so when nothing is published yet a placeholder is returned (it 404s).
 */
export async function generateStaticParams() {
  const slugs = (await getInsights()).map((article) => ({ slug: article.slug }));
  return slugs.length ? slugs : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const article = await getInsightBySlug((await params).slug);
  if (!article) return {};
  const image = article.seo?.image?.url ? article.seo.image : article.coverImage?.url ? article.coverImage : undefined;
  return pageMetadata({
    title: article.seo?.title || article.title,
    description: article.seo?.description || article.excerpt || undefined,
    path: `/insights/${article.slug}`,
    image,
    type: "article",
    openGraph: {
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: article.author ? [article.author] : undefined,
      tags: article.tags,
    },
  });
}

export default async function ArticlePage({ params }: PageProps<"/insights/[slug]">) {
  const article = await getInsightBySlug((await params).slug);
  if (!article) notFound();
  const [siteUrl, articles] = await Promise.all([getSiteUrl(), getInsights()]);
  return (
    <>
      <JsonLd data={articleLd(siteUrl, article)} />
      <Breadcrumbs
        items={[
          { name: "Editorial Insights", path: "/editorial-insights" },
          { name: article.title, path: `/insights/${article.slug}` },
        ]}
      />
      <ArticleView article={article} html={sanitizeArticleHtml(article.body)} related={relatedArticles(article, articles)} />
    </>
  );
}
