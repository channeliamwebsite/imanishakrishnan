import NextImage from "next/image";
import type { CopyLink, CopySection } from "@/lib/content/page-copy";
import { cn } from "@/lib/cn";
import { cta } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const external = (href: string) => (/^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** A call to action from the page copy, tracked by its name. */
export function CopyButton({ link, location, variant = "primary" }: { link: CopyLink; location: string; variant?: "primary" | "text" }) {
  return (
    <Button href={link.href} variant={variant} {...external(link.href)} {...cta(link.name, location)}>
      {link.label}
    </Button>
  );
}

/**
 * Page copy (lib/content/page-copy.ts) in the site's section layout. `location` is the cta_location
 * sent to analytics. Composition follows the content:
 * - text only: an editorial two-column layout (heading left, copy right) on desktop;
 * - items (H3 blocks): numbered cards;
 * - photographs: a framed grid; links: a CTA row.
 */
export function CopySections({ sections, location }: { sections: CopySection[]; location: string }) {
  return sections.map((s) => {
    const textOnly = !s.items && !s.images;
    return (
      <section key={s.heading} className="pb-section">
        <div className={cn("container-site section-rule", textOnly && "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-grid")}>
          <Reveal>
            <SectionHeading title={s.heading} className={textOnly ? "lg:sticky lg:top-28 lg:mb-0" : undefined} />
          </Reveal>
          <div className="flex flex-col gap-10">
            {s.paragraphs && (
              <Reveal className="prose-editorial type-body max-w-[46rem] text-foreground/80">
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </Reveal>
            )}
            {s.items && (
              <ul className={cn("grid gap-card", s.items.length > 1 && "sm:grid-cols-2", s.items.length === 3 && "lg:grid-cols-3")}>
                {s.items.map((item, i) => (
                  <li key={item.title}>
                    <Reveal delay={i * 0.06} className="h-full">
                      <div className="group flex h-full flex-col rounded-card border hairline bg-white p-6 transition-[box-shadow,transform] duration-300 ease-editorial hover:shadow-[0_14px_36px_rgba(28,26,26,0.08)] motion-safe:hover:-translate-y-0.5 md:p-7">
                        <span aria-hidden className="type-figure text-[0.9375rem] text-rose">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <h3 className="type-h3 mt-4 text-foreground">{item.title}</h3>
                        <p className="type-small mt-3 max-w-[34rem] text-foreground/70">{item.text}</p>
                        {item.link && (
                          <div className="mt-auto pt-6">
                            <CopyButton link={item.link} location={location} variant="text" />
                          </div>
                        )}
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ul>
            )}
            {s.images && (
              <ul className="grid gap-card sm:grid-cols-2 lg:grid-cols-3">
                {s.images.map((m, i) => (
                  <li key={m.publicId}>
                    <Reveal delay={i * 0.06}>
                      <figure>
                        <NextImage
                          src={m.url}
                          alt={m.alt ?? ""}
                          width={m.width ?? 1200}
                          height={m.height ?? 900}
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw"
                          className="aspect-[4/3] w-full rounded-card object-cover"
                        />
                        {m.caption && <figcaption className="type-small mt-3 text-muted">{m.caption}</figcaption>}
                      </figure>
                    </Reveal>
                  </li>
                ))}
              </ul>
            )}
            {s.links && (
              <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
                {s.links.map((link, i) => (
                  <CopyButton key={link.label} link={link} location={location} variant={i === 0 ? "primary" : "text"} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  });
}
