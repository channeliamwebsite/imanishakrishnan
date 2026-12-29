import type { Insight, SectionCopy } from "@/types/content";
import { SECTION_IDS } from "@/lib/sections";
import { ArticleCard } from "@/components/insights/ArticleCard";
import { CarouselNav } from "@/components/ui/CarouselNav";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Button } from "@/components/ui/Button";
import { cta } from "@/lib/analytics";

const TRACK_ID = "insights-track";

/** The central article list. Used unless the CMS sets its own link (Admin → Insights section). */
const ALL_ARTICLES = { label: "View All Articles", href: "/blog" };

export function InsightsSection({
  items,
  copy,
}: {
  items: Insight[];
  copy: SectionCopy["insights"];
}) {
  const hasArticles = items.length > 0;
  // The articles moved to /blog: an older CMS link to /editorial-insights opens the blog instead.
  const allArticles = copy.cta && copy.cta.href !== "/editorial-insights" ? copy.cta : ALL_ARTICLES;
  return (
    <section id={SECTION_IDS.insights} className="section-y">
      <div className="container-site">
        <SectionHeading
          label={copy.label}
          title={copy.heading}
          intro={copy.intro}
          introPlacement="inline"
          aside={
            hasArticles && (
              <>
                <Button href={allArticles.href} variant="text" {...cta("insights_view_all", "insights")}>
                  {allArticles.label}
                </Button>
                <CarouselNav targetId={TRACK_ID} className="hidden md:flex" />
              </>
            )
          }
        />

        {/* No published articles yet (insights collection empty): an honest note instead of sample cards. */}
        {!hasArticles && copy.emptyText && (
          <p className="type-small border-t hairline pt-6 text-muted">{copy.emptyText}</p>
        )}

        {/* Mobile: stacked. Tablet: 2 visible, scrollable. Desktop: 3. */}
        <ul id={TRACK_ID} className="grid gap-card md:scroll-track md:flex">
          {items.map((post, i) => {
            return (
              <li
                key={post.id}
                className="md:w-[calc((100%-var(--card-gap))/2)] md:shrink-0 lg:w-[calc((100%-2*var(--card-gap))/3)]"
              >
                <Reveal delay={i * 0.08} className="h-full">
                  <ArticleCard post={post} />
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
