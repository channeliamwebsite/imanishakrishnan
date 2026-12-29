import Link from "next/link";
import { breadcrumbLd, getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export type Crumb = { name: string; path: string };

/**
 * Home › … › current page, directly under the header and above the page heading. The visible trail
 * and its schema.org BreadcrumbList come from the same `items`, so they always agree. `items`
 * excludes Home; the last one is the current page (not a link, aria-current="page"). Wraps on
 * small screens; a long current title is truncated rather than overflowing. Not used on the homepage.
 */
export async function Breadcrumbs({ items }: { items: Crumb[] }) {
  const siteUrl = await getSiteUrl();
  const trail: Crumb[] = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbLd(siteUrl, items)} />
      <div className="container-site pt-6 sm:pt-8">
        <nav aria-label="Breadcrumb">
          <ol className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] font-medium text-muted">
            {trail.map((crumb, i) => {
              const current = i === trail.length - 1;
              return (
                <li key={crumb.path + i} className={current ? "flex min-w-0 max-w-full items-center gap-2" : "flex items-center gap-2"}>
                  {i > 0 && (
                    <span aria-hidden className="text-rose/70">
                      /
                    </span>
                  )}
                  {current ? (
                    <span aria-current="page" className="truncate text-foreground/80">
                      {crumb.name}
                    </span>
                  ) : (
                    <Link
                      href={crumb.path}
                      className="transition-colors hover:text-burgundy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>
    </>
  );
}
