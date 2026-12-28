import type { Metadata } from "next";
import { getAbout } from "@/lib/content";
import { profile as fallbackProfile } from "@/lib/content/profile";
import { isCloudinaryUrl } from "@/lib/cloudinary/url";
import { Reveal } from "@/components/ui/Reveal";
import { AwardsShowcase } from "@/components/awards/AwardsShowcase";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { AWARDS } from "@/lib/content/page-copy";

const TITLE = "Awards & Recognition";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/awards" });
}

/**
 * Awards & Recognition: a visual showcase of the award images from the /about Recognition gallery
 * (about/main → profile.achievements.gallery, managed in Admin → Awards). Below it, the written
 * list: each award with what it recognised (profile.achievements.groups).
 */
export default async function AwardsPage() {
  const about = await getAbout();
  const achievements = (about.profile ?? fallbackProfile).achievements;
  const items = (achievements.gallery ?? []).filter((g) => g.published !== false && isCloudinaryUrl(g.image.url));

  return (
    <>
      <Breadcrumbs items={[{ name: "About", path: "/about" }, { name: TITLE, path: "/awards" }]} />
      {/* ── Hero ── */}
      <section className="section-y pb-12 lg:pb-16">
        <div className="container-site">
          <div className="animate-rise">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
              <div className="lg:col-span-7">
                <p className="type-label flex items-center gap-4 text-rose">
                  Recognition
                  <span aria-hidden className="block h-px w-12 bg-rose/50" />
                </p>
                <h1 className="type-h1 mt-5 text-foreground">{AWARDS.heading}</h1>
              </div>
              <div className="lg:col-span-5 lg:pb-2">
                <span aria-hidden className="block h-0.5 w-16 bg-burgundy" />
                <p className="type-lead mt-6 text-foreground/80">
                  {AWARDS.intro}
                </p>
                {achievements.tagline && <p className="type-meta mt-4 text-muted">{achievements.tagline}</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── The gallery ── */}
      <section className="pb-section">
        <div className="container-site border-t hairline pt-10 lg:pt-14">
          {items.length > 0 ? (
            <AwardsShowcase items={items} />
          ) : (
            <p className="type-body text-muted">Award images will appear here once they are added.</p>
          )}
        </div>
      </section>

      {/* ── The written list ── */}
      {achievements.groups.map((group) => (
        <section key={group.heading} className="pb-section">
          <div className="container-site section-rule">
            <p className="type-caps text-rose">{group.heading}</p>
            <ul className="mt-8 grid gap-x-grid gap-y-10 md:grid-cols-2">
              {group.items.map((a) => (
                <li key={a.title} className="border-t hairline pt-5">
                  <Reveal>
                    <h2 className="type-h4 text-foreground">{a.title}</h2>
                    {a.description && <p className="type-body mt-2 max-w-[36rem] text-foreground/75">{a.description}</p>}
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  );
}
