import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Insight } from "@/types/content";
import { Card, CardBody } from "@/components/ui/Card";
import { MediaImage } from "@/components/ui/Image";
import { cta } from "@/lib/analytics";

// "APR 12, 2026" — uppercase comes from the type-meta token.
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** One article: image, date · category, title, excerpt. `location` names the list for analytics. */
export function ArticleCard({ post, location = "insights", headingAs: Heading = "h3" }: { post: Insight; location?: string; headingAs?: "h3" | "h4" }) {
  const href = `/insights/${post.slug}`;
  return (
    <Card>
      <Link href={href} className="block overflow-hidden" tabIndex={-1} aria-hidden>
        <MediaImage
          media={post.coverImage}
          ratio="13/5"
          sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
          imageClassName="transition-transform duration-[400ms] ease-editorial group-hover:scale-[1.02]"
        />
      </Link>
      <CardBody>
        <p className="type-meta flex flex-wrap items-center gap-x-2 text-subtle">
          <time dateTime={post.publishedAt}>{dateFormat.format(new Date(post.publishedAt))}</time>
          <span aria-hidden>·</span>
          <span>{post.category}</span>
        </p>
        <Heading className="type-h3 mt-1 text-foreground">
          <Link href={href} className="transition-colors hover:text-burgundy" {...cta("article_open", location)}>
            {post.title}
          </Link>
        </Heading>
        <p className="type-small text-muted">{post.excerpt}</p>
        <Link
          href={href}
          className="type-button inline-flex items-center gap-3 self-start pt-3 text-burgundy transition-colors hover:text-foreground"
        >
          <span>
            Read More<span className="sr-only">: {post.title}</span>
          </span>
          <ArrowRight
            className="size-3.5 transition-transform duration-300 ease-editorial group-hover:translate-x-1"
            aria-hidden
          />
        </Link>
      </CardBody>
    </Card>
  );
}
