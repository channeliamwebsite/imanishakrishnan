import NextImage from "next/image";
import type { WorkDetailContent } from "@/lib/content";
import { SECTION_IDS, sectionHref } from "@/lib/sections";
import { isCloudinaryUrl } from "@/lib/cloudinary/url";
import { cn } from "@/lib/cn";
import { cta } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { MediaImage } from "@/components/ui/Image";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CopyButton, CopySections } from "@/components/page/CopySections";
import { WORK_COPY, biographyWithAdvisoryLaunched } from "@/lib/content/page-copy";
import { WorkGallery } from "./WorkGallery";

/** External destinations open in a new tab, safely. */
const linkProps = (href: string) =>
  /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

/**
 * Detail page of a Selected Work item (/work/{slug}). Same editorial system as /about: page
 * header with the burgundy rule, section rules, SectionHeading, figure typography for numbers.
 * Every block renders only when its content exists. Pages in WORK_COPY (lib/content/page-copy.ts) take
 * their heading, introduction and extra sections from there; images, figures and milestones stay in the CMS.
 */
export function WorkDetailView({ item, expertise, milestones, copy }: WorkDetailContent) {
  const { detail } = item;
  const slug = item.slug ?? item.id;
  const page = WORK_COPY[slug];
  const location = `work_${slug.replace(/-/g, "_")}`;
  const title = page?.title ?? detail?.title ?? item.title;
  // Not repeated when the closing section already links to the same address.
  const bare = (href: string) => href.replace(/\/+$/, "");
  const closingLinks = (page?.closing ?? []).flatMap((s) => s.links ?? []).map((l) => bare(l.href));
  const siteLink = detail?.cta && !closingLinks.includes(bare(detail.cta.href)) ? detail.cta : undefined;
  const eyebrow = [item.category, item.tagline].filter(Boolean).join(" · ");
  const gallery = (item.gallery ?? []).filter((m) => isCloudinaryUrl(m.url));
  const cover = item.coverImage && isCloudinaryUrl(item.coverImage.url) ? item.coverImage : undefined;
  const meta = [detail?.organisation, detail?.period].filter(Boolean).join(" · ");
  const backHref = sectionHref(SECTION_IDS.impact);

  return (
    <>
      {/* Hero */}
      <section className="section-y pb-0">
        <div className="container-site">
          <div className="animate-rise">
            {eyebrow && <p className="type-label text-rose">{eyebrow}</p>}
            <h1 className="type-h1 mt-4 text-foreground">{title}</h1>
            <span aria-hidden className="mt-6 block h-0.5 w-16 bg-burgundy" />
            <p className="type-lead mt-6 max-w-[48rem] text-foreground/85">{page?.intro ?? detail?.intro ?? item.description}</p>
            {meta && <p className="type-meta mt-4 text-muted">{meta}</p>}
            {page?.action && (
              <div className="mt-8">
                <CopyButton link={page.action} location={`${location}_hero`} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured image — shown whole at its own proportions; an editorial placeholder frame until uploaded. */}
      <section className="section-y">
        <div className="container-site">
          <Reveal>
            {cover ? (
              <figure>
                <NextImage
                  src={cover.url}
                  alt={cover.alt ?? title}
                  width={cover.width ?? 1400}
                  height={cover.height ?? 600}
                  sizes="(min-width: 1360px) 1280px, 100vw"
                  preload
                  className="mx-auto h-auto max-h-[42rem] w-auto max-w-full"
                />
                {cover.caption && <figcaption className="type-small mt-3 text-muted">{cover.caption}</figcaption>}
              </figure>
            ) : (
              <MediaImage media={item.coverImage} ratio="7/3" sizes="(min-width: 1360px) 1280px, 100vw" />
            )}
          </Reveal>
        </div>
      </section>

      {page?.lead && <CopySections sections={page.lead} location={location} />}

      {/* About */}
      {!page?.rewrite && detail?.paragraphs && (
        <section className="pb-section">
          <div className="container-site">
            <div className="section-rule">
              <Reveal>
                <SectionHeading label={copy.aboutLabel} title={detail.aboutHeading ?? title} />
              </Reveal>
              <div className="prose-editorial type-body max-w-[46rem] text-foreground/80">
                {biographyWithAdvisoryLaunched(detail.paragraphs).map((p, i) => (
                  <Reveal key={i} delay={Math.min(i, 3) * 0.05}>
                    <p>{p}</p>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Key figures */}
      {detail?.highlights && (
        <section className="pb-section">
          <div className="container-site">
            <div className="section-rule">
              <Reveal>
                <SectionHeading title={copy.highlightsLabel} />
              </Reveal>
              <ul className="grid grid-cols-2 gap-y-8 md:grid-cols-3">
                {detail.highlights.map((h, i) => (
                  <li
                    key={i}
                    className={cn(
                      "hairline min-w-0",
                      i % 2 === 1 ? "border-l pl-4 xs:pl-6" : "pr-4 xs:pr-6",
                      "md:border-l-0 md:px-0 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-8",
                    )}
                  >
                    <Reveal delay={i * 0.08}>
                      <p className="type-figure text-[clamp(1.875rem,7.5vw,2.25rem)] leading-none text-burgundy md:text-[clamp(2.25rem,3.2vw,2.875rem)]">
                        {h.value}
                      </p>
                      <p className="type-caps mt-3 text-foreground">{h.label}</p>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* The work — the referenced area of expertise */}
      {!page?.rewrite && expertise && (
        <section className="pb-section">
          <div className="container-site">
            <div className="section-rule">
              <Reveal>
                <SectionHeading label={copy.workLabel} title={expertise.title} />
              </Reveal>
              <div className="prose-editorial type-body max-w-[46rem] text-foreground/80">
                <Reveal>
                  <p>{expertise.description}</p>
                </Reveal>
                {expertise.details?.map((p, i) => (
                  <Reveal key={i} delay={Math.min(i + 1, 3) * 0.05}>
                    <p>{p}</p>
                  </Reveal>
                ))}
              </div>
              {expertise.strengths && (
                <Reveal className="mt-10 max-w-[46rem] border-l-2 border-burgundy pl-6 md:pl-8">
                  <p className="type-label text-rose">{copy.strengthsLabel}</p>
                  <p className="type-body mt-3 text-foreground/80">{expertise.strengths}</p>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Journey & impact — the same timeline entries as the homepage and /about */}
      {!page?.hideMilestones && milestones.length > 0 && (
        <section className="pb-section">
          <div className="container-site">
            <div className="section-rule">
              <Reveal>
                <SectionHeading title={copy.milestonesLabel} />
              </Reveal>
              <ol className="relative max-w-[46rem]">
                {milestones.map((entry, i) => {
                  const vision = entry.kind === "vision";
                  const last = i === milestones.length - 1;
                  return (
                    <li key={entry.id} className="relative pb-10 pl-9 last:pb-0">
                      {!last && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute bottom-0 left-0 top-[0.6rem] w-px",
                            milestones[i + 1]?.kind === "vision" ? "border-l border-dashed border-rose/60" : "bg-burgundy/60",
                          )}
                        />
                      )}
                      <span
                        aria-hidden
                        className={cn(
                          "absolute left-0 top-[0.45rem] size-[7px] -translate-x-[3px] rounded-full",
                          vision ? "border border-rose bg-background" : "bg-burgundy",
                        )}
                      />
                      <Reveal y={10}>
                        <p className={cn("type-figure text-[1.125rem] leading-tight", vision ? "text-rose" : "text-burgundy")}>
                          {entry.year}
                          {vision && <span className="type-label ml-3 align-middle text-rose">Vision</span>}
                        </p>
                        <h3 className="type-h4 mt-1 text-foreground">{entry.title}</h3>
                        {entry.description && <p className="type-small mt-2 text-muted">{entry.description}</p>}
                      </Reveal>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </section>
      )}

      {/* Gallery — uploaded images only */}
      {gallery.length > 0 && (
        <section className="pb-section">
          <div className="container-site">
            <div className="section-rule">
              <Reveal>
                <SectionHeading title={copy.galleryLabel} />
              </Reveal>
              <WorkGallery images={gallery} label={title} />
            </div>
          </div>
        </section>
      )}

      {page?.closing && <CopySections sections={page.closing} location={location} />}

      {/* Call to action — the external site opens only from here */}
      <section className="pb-section">
        <div className="container-site">
          <div className="section-rule">
            <Reveal className="flex flex-wrap items-center gap-6">
              {siteLink && (
                <Button href={siteLink.href} variant={page?.closing ? "text" : "primary"} {...linkProps(siteLink.href)} {...cta(location, "work_detail")}>
                  {siteLink.label}
                </Button>
              )}
              <Button href={backHref} variant="text" icon="none">
                {copy.backLabel}
              </Button>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
