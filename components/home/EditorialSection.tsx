"use client";

import type { VideoItem } from "@/types/content";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VideoCard, VideoModal, usePlayer } from "@/components/video/VideoPlayer";
import { cta } from "@/lib/analytics";

/** Editorial Insights on the homepage: the three newest YouTube editorials (Admin → Editorial Insights). */
export function EditorialSection({ videos }: { videos: VideoItem[] }) {
  const { playing, play, close } = usePlayer();
  if (videos.length === 0) return null;
  return (
    <section id="editorial-insights" className="section-y section-tint">
      <div className="container-site">
        <SectionHeading
          label="Editorials · Commentary"
          title="Editorial Insights"
          intro="Nisha Krishnan on business, policy and India’s economy."
          introPlacement="inline"
          aside={
            <Button href="/editorial-insights" variant="text" {...cta("editorial_view_all", "home_editorial")}>
              Watch All Editorials
            </Button>
          }
        />
        <ul className="grid gap-x-card gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {videos.slice(0, 3).map((v, i) => (
            <li key={v.id} className="sm:last:max-lg:hidden">
              <Reveal delay={i * 0.08}>
                <VideoCard video={v} onPlay={play} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      {playing && <VideoModal source={playing} onClose={close} />}
    </section>
  );
}
