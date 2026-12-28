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
 * Page copy (lib/content/page-copy.ts) in the site's section layout: H2 with the section rule,
 * paragraphs, H3 blocks, photographs and links. `location` is the cta_location sent to analytics.
 */
export function CopySections({ sections, location }: { sections: CopySection[]; location: string }) {
  return sections.map((s) => (
    <section key={s.heading} className="pb-section">
      <div className="container-site section-rule">
        <Reveal>
          <SectionHeading title={s.heading} />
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
            <ul className={cn("grid gap-x-grid gap-y-10", s.items.length > 1 && "sm:grid-cols-2", s.items.length === 3 && "lg:grid-cols-3")}>
              {s.items.map((item, i) => (
                <li key={item.title} className="border-t hairline pt-5">
                  <Reveal delay={i * 0.06}>
                    <h3 className="type-h4 text-foreground">{item.title}</h3>
                    <p className="type-body mt-2 max-w-[34rem] text-foreground/75">{item.text}</p>
                    {item.link && (
                      <div className="mt-4">
                        <CopyButton link={item.link} location={location} variant="text" />
                      </div>
                    )}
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
                        className="aspect-[4/3] w-full object-cover"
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
  ));
}
