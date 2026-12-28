import type { Metadata } from "next";
import NextImage from "next/image";
import { pageMetadata } from "@/lib/seo";
import { LINKS, PHOTOS, SPEAKING } from "@/lib/content/page-copy";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { PageIntro } from "@/components/layout/PageIntro";
import { CopyButton, CopySections } from "@/components/page/CopySections";
import { Reveal } from "@/components/ui/Reveal";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ path: "/speaking", image: PHOTOS.speaking });
}

/** /speaking — topics, formats, engagements and the speaking enquiry (copy: lib/content/page-copy.ts). */
export default function SpeakingPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Speaking", path: "/speaking" }]} />
      <section className="section-y">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <PageIntro label="Speaking" title={SPEAKING.heading} intro={SPEAKING.intro} />
            <div className="mt-8">
              <CopyButton link={LINKS.bookSpeaker} location="speaking_hero" />
            </div>
          </div>
          <Reveal delay={0.08} className="lg:col-span-5">
            <NextImage
              src={PHOTOS.speaking.url}
              alt={PHOTOS.speaking.alt}
              width={PHOTOS.speaking.width}
              height={PHOTOS.speaking.height}
              sizes="(min-width: 1024px) 38vw, 100vw"
              preload
              className="h-auto w-full object-cover"
            />
          </Reveal>
        </div>
      </section>
      <CopySections sections={SPEAKING.sections} location="speaking" />
    </>
  );
}
