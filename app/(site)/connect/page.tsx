import type { Metadata } from "next";
import NextImage from "next/image";
import { getAbout } from "@/lib/content";
import { isCloudinaryUrl } from "@/lib/cloudinary/url";
import { pageMetadata } from "@/lib/seo";
import { Reveal } from "@/components/ui/Reveal";
import { ConnectForm } from "@/components/connect/ConnectForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

const TITLE = "Connect with Nisha Krishnan";
const DESCRIPTION =
  "Start a conversation with Nisha Krishnan about business growth, digital media and storytelling, ecosystem collaborations, speaking and events, or media and press.";

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ absoluteTitle: TITLE, description: DESCRIPTION, path: "/connect" });
}

/** Same soft fade as the /about portrait: mostly at the bottom, gently at the sides. */
const FADE_MASK = [
  "linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)",
  "linear-gradient(to right, transparent 0%, #000 9%, #000 91%, transparent 100%)",
].join(", ");

/** /connect — why to get in touch, the enquiry types and the enquiry form. */
export default async function ConnectPage() {
  const about = await getAbout();
  const portrait = about.profile?.intro?.image;
  const hasPortrait = !!portrait?.url && isCloudinaryUrl(portrait.url);

  return (
    <>
      <Breadcrumbs items={[{ name: "Connect", path: "/connect" }]} />

      {/* ── Hero ── */}
      <section className="section-y">
        <div className="container-site grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className={hasPortrait ? "lg:col-span-7" : "lg:col-span-9"}>
            <p className="type-label flex items-center gap-4 text-rose">
              Let&rsquo;s Connect
              <span aria-hidden className="block h-px w-12 bg-rose/50" />
            </p>
            <h1 className="type-h1 mt-5 text-foreground">Good Conversations Can Create Meaningful Change.</h1>
            <span aria-hidden className="mt-6 block h-0.5 w-16 bg-burgundy" />
            <p className="type-lead mt-6 max-w-[40rem] text-foreground/85">
              Whether you&rsquo;re exploring business growth, digital media, strategic advisory, or an opportunity to
              collaborate, let&rsquo;s start a conversation.
            </p>
            <p className="type-body mt-4 max-w-[36rem] text-muted">
              Tell us a little about what brings you here, and we&rsquo;ll help direct your enquiry appropriately.
            </p>
            <a
              href="#topics"
              className="type-button group mt-8 inline-flex items-center gap-3 text-burgundy transition-colors hover:text-foreground"
            >
              Choose a topic
              <span aria-hidden className="block h-px w-8 bg-current transition-all duration-300 group-hover:w-12" />
            </a>
          </Reveal>
          {hasPortrait && (
            <Reveal delay={0.1} className="lg:col-span-5">
              <figure
                className="relative mx-auto w-fit lg:mr-0"
                style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}
              >
                <NextImage
                  src={portrait!.url}
                  alt={portrait!.alt ?? "Nisha Krishnan"}
                  width={portrait!.width ?? 1200}
                  height={portrait!.height ?? 1600}
                  sizes="(min-width: 1024px) 26rem, 22rem"
                  preload
                  className="relative h-[22rem] w-auto max-w-full object-contain sm:h-[26rem] lg:h-[32rem]"
                />
              </figure>
            </Reveal>
          )}
        </div>
      </section>

      <ConnectForm />
    </>
  );
}
