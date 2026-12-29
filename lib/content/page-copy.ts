import type { MediaAsset, TimelineEntry } from "@/types/content";
import type { EnquiryCategory } from "@/lib/enquiries";

/**
 * Page copy and search metadata from the client's website content document. It lives in code, and
 * on the pages below it takes precedence over the matching CMS text (page headings, introductions
 * and search titles). Photographs, events, videos, press, awards and testimonials stay in the CMS.
 * Anything the document marks [Confirm] or [Add] is NOT here: see docs/pending-content.md.
 */

/** Search title and description by path. Titles are complete — no "| Nisha Krishnan" is added. */
export const PAGE_SEO: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Nisha Krishnan | Journalist & Media Entrepreneur",
    description:
      "Nisha Krishnan is an award-winning journalist, founder of channeliam.com and business advisor. Explore her work or book an appointment.",
  },
  "/speaking": {
    title: "Keynote Speaker in Kerala, India & UAE | Nisha Krishnan",
    description:
      "Book Nisha Krishnan, journalist and media entrepreneur, for keynotes and panels on women entrepreneurship, startups, storytelling and AI in media.",
  },
  "/work/strategic-business-advisory": {
    title: "Strategic Business Advisor in India | Nisha Krishnan",
    description:
      "Acting CXO services, startup mentoring and IPO readiness support for founders in Kerala and across India. Book a discussion with Nisha Krishnan.",
  },
  "/work/she-power": {
    title: "She Power: Women Entrepreneurship in India | Nisha Krishnan",
    description:
      "She Power supports women entrepreneurs with leadership development, digital skills, visibility and networking. See the initiative and how to join.",
  },
  "/ecosystem-enabler": {
    title: "Startup Ecosystem Builder in Kerala | Nisha Krishnan",
    description:
      "How Nisha Krishnan connects founders, business leaders, institutions and experts through events, media and collaborations in the startup ecosystem.",
  },
  "/about": {
    title: "About Nisha Krishnan | Founder of channeliam.com",
    description:
      "The journey of Nisha Krishnan, woman entrepreneur and business journalist from Kerala, and founder of channeliam.com.",
  },
  "/work/channeliam": {
    title: "channeliam.com | Digital Media Founder Nisha Krishnan",
    description:
      "How digital media founder Nisha Krishnan built channeliam.com, a business and startup media platform with over 15,000 stories.",
  },
  "/work/i-am-startup-studio": {
    title: "I AM Startup Studio | Campus Entrepreneurship",
    description:
      "I AM Startup Studio connects student innovators with industry through student reporting and mentoring across 45+ colleges.",
  },
  "/awards": {
    title: "Awards & Recognition | Journalist Nisha Krishnan",
    description:
      "Awards received by journalist Nisha Krishnan, including the Laadli Media Award and Kerala State Media Award.",
  },
  "/media": {
    title: "Nisha Krishnan in the Media | Press Coverage",
    description: "News coverage and interviews featuring Nisha Krishnan, journalist and founder of channeliam.com.",
  },
  "/testimonials": {
    title: "Testimonials | What People Say About Nisha Krishnan",
    description: "Read what founders, partners and colleagues say about working with Nisha Krishnan.",
  },
  "/videos": {
    title: "Talks, Interviews and Panels | Nisha Krishnan",
    description:
      "Watch talks, interviews and panel discussions with Nisha Krishnan on startups, business and women entrepreneurship.",
  },
  "/editorial-insights": {
    title: "Editorial Insights | Videos by Nisha Krishnan",
    description: "Watch Editorial Insights, Nisha Krishnan’s YouTube editorials on business, policy, energy and India’s economy.",
  },
  "/blog": {
    title: "Business and Startup Blog | Nisha Krishnan",
    description: "Articles by Nisha Krishnan on business, startups, storytelling, media and Kerala’s economy.",
  },
  "/connect": {
    title: "Book an Appointment with Nisha Krishnan",
    description:
      "Book an appointment or send an enquiry to Nisha Krishnan for business advisory, speaking, media or collaborations.",
  },
  "/insights/the-art-of-storytelling": {
    title: "Brand Storytelling for Business Growth | Nisha Krishnan",
    description:
      "How brand storytelling builds trust, emotional connection and differentiation, and helps a business grow.",
  },
  "/insights/ipo-readiness-checklist-for-founders": {
    title: "IPO Readiness Checklist for Founders | Nisha Krishnan",
    description:
      "Is your company ready to go public? A practical IPO readiness checklist for founders: finances, governance, compliance, team and story.",
  },
  "/insights/journalist-turned-entrepreneur": {
    title: "Journalist Turned Entrepreneur: Nisha Krishnan’s Journey",
    description:
      "How Nisha Krishnan moved from broadcast journalism to founding channeliam.com, and what the journey can teach first-time founders.",
  },
  "/insights/kerala-startup-ecosystem-guide": {
    title: "Kerala Startup Ecosystem: A Founder’s Guide",
    description:
      "A practical guide to the Kerala startup ecosystem: where founders find support, mentors, incubators, funding routes and networks.",
  },
  "/insights/what-is-constructive-journalism": {
    title: "What Is Constructive Journalism? | Nisha Krishnan",
    description:
      "What constructive journalism means, how it differs from positive news, and why it matters for business and startup reporting.",
  },
  "/insights/ai-powered-media": {
    title: "AI-Powered Media: What Changes for Newsrooms",
    description:
      "How AI news presenters and newsroom tools are changing digital media, where they help and why human editorial judgement still matters.",
  },
};

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

/** `name` is the cta_name sent to Google Tag Manager (docs/analytics.md). */
export interface CopyLink {
  label: string;
  href: string;
  name: string;
}

export interface CopySection {
  heading: string;
  paragraphs?: string[];
  /** H3 blocks. */
  items?: { title: string; text: string; link?: CopyLink }[];
  images?: MediaAsset[];
  /** The first is a button, the others are text links. */
  links?: CopyLink[];
}

/** The enquiry form with a topic already chosen (components/connect/ConnectForm.tsx). */
export const connectHref = (topic: EnquiryCategory) => `/connect?topic=${topic}#enquiry`;

/**
 * Calendar booking page (Calendly, Google Calendar…), set as NEXT_PUBLIC_BOOKING_URL. Until there is
 * one, "Book an appointment" opens the enquiry form and /connect shows no "Book a Time" section.
 */
const booking = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
export const BOOKING_URL = booking && /^https:\/\//.test(booking) ? booking : undefined;

export const LINKS = {
  bookAppointment: { label: "Book an Appointment", href: BOOKING_URL ?? connectHref("advisory"), name: "book_appointment" },
  bookSpeaker: { label: "Book Nisha to Speak", href: connectHref("speaking"), name: "book_speaker" },
  advisory: { label: "Business Advisory", href: "/work/strategic-business-advisory", name: "business_advisory" },
  speaking: { label: "Speaking", href: "/speaking", name: "speaking" },
  joinShePower: { label: "Join She Power", href: connectHref("ecosystem"), name: "join_she_power" },
} satisfies Record<string, CopyLink>;

const CLOUD = "https://res.cloudinary.com/a6fctgvh/image/upload";
/** Photographs already used on the site. */
export const PHOTOS = {
  speaking: {
    url: `${CLOUD}/v1791970705/nisha-krishnan/profile/fcj6o7sdezvfpjd7x8o8.jpg`,
    publicId: "nisha-krishnan/profile/fcj6o7sdezvfpjd7x8o8",
    alt: "Nisha Krishnan holding a Channeliam microphone",
    width: 1600,
    height: 1312,
  },
  shePowerSummit: {
    url: `${CLOUD}/v1792751475/nisha-krishnan/speaking/zlp7ndq5gb9sw3cnzvr1.jpg`,
    publicId: "nisha-krishnan/speaking/zlp7ndq5gb9sw3cnzvr1",
    alt: "Guests on stage at She Power Summit 2025",
    caption: "She Power Summit 2025",
    width: 1024,
    height: 682,
  },
  aiNewsrooms: {
    url: `${CLOUD}/v1792751498/nisha-krishnan/speaking/jg7evuulyd4738cfbl6u.jpg`,
    publicId: "nisha-krishnan/speaking/jg7evuulyd4738cfbl6u",
    alt: "Nisha Krishnan on stage at a panel discussion on AI in newsrooms",
    caption: "Panel discussion on AI in newsrooms",
    width: 2048,
    height: 1552,
  },
  hackathon: {
    url: `${CLOUD}/v1792751579/nisha-krishnan/speaking/rahzehan9cimyig7canz.jpg`,
    publicId: "nisha-krishnan/speaking/rahzehan9cimyig7canz",
    alt: "Nisha Krishnan talking with participants at the Gen AI hackathon with Kerala Startup Mission",
    caption: "Gen AI hackathon with Kerala Startup Mission",
    width: 1365,
    height: 2048,
  },
  newsroom: {
    url: `${CLOUD}/v1791971125/nisha-krishnan/timeline/c2yxv7sycn5e0wgbeesg.jpg`,
    publicId: "nisha-krishnan/timeline/c2yxv7sycn5e0wgbeesg",
    alt: "Nisha Krishnan presenting the news at Jeevan TV",
    width: 760,
    height: 566,
  },
  laadliAward: {
    url: `${CLOUD}/v1791971141/nisha-krishnan/timeline/spsz6kjoapam3r1klrvc.jpg`,
    publicId: "nisha-krishnan/timeline/spsz6kjoapam3r1klrvc",
    alt: "Nisha Krishnan receiving a Laadli Media Award",
    width: 1600,
    height: 1074,
  },
  advisory: {
    url: `${CLOUD}/v1792665531/nisha-krishnan/work/covers/q0ogr1hmzv8xz6ywapzm.png`,
    publicId: "nisha-krishnan/work/covers/q0ogr1hmzv8xz6ywapzm",
    alt: "A business team in a meeting around a boardroom table",
    width: 1400,
    height: 600,
  },
} satisfies Record<string, MediaAsset>;

/* ------------------------------------------------------------------ */
/* Homepage                                                            */
/* ------------------------------------------------------------------ */

export const HOME = {
  name: "Nisha Krishnan",
  identity: "Journalist, Media Entrepreneur and Ecosystem Builder",
  intro:
    "Nisha Krishnan is the founder of channeliam.com. She advises founders, speaks at events and supports women entrepreneurs.",
};

/** The milestones kept on the homepage (the full timeline is on /about), by title. */
const HOME_MILESTONES = [/journalism career/i, /^founded channeliam/i, /^she power/i, /strategic business advisory/i];

export function homeTimeline(entries: TimelineEntry[]): TimelineEntry[] {
  const picked = entries.filter((e) => HOME_MILESTONES.some((m) => m.test(e.title)));
  return picked.length >= 3 ? picked.slice(0, 4) : entries.slice(0, 4);
}

/** The advisory has launched: its CMS milestone was written before launch, as a plan. */
export function withAdvisoryLaunched(entries: TimelineEntry[]): TimelineEntry[] {
  return entries.map((e) =>
    /^launching channeliam strategic business advisory$/i.test(e.title.trim())
      ? {
          ...e,
          kind: undefined,
          title: "Launched Channeliam Strategic Business Advisory",
          description:
            "Launched Channeliam Strategic Business Advisory to help businesses plan and carry out their next stage of growth, including market expansion, sales, digital transformation, valuation and IPO readiness.",
        }
      : e,
  );
}

const LAUNCHED_ADVISORY =
  "In 2026 she launched Channeliam Strategic Business Advisory, which helps founders and business owners plan and carry out their next stage of growth through acting CXO services, startup mentoring, market expansion, and valuation and IPO readiness support.";

/** Biography paragraphs written before the advisory launched (as a plan) become one launched statement. */
export function biographyWithAdvisoryLaunched(paragraphs: string[]): string[] {
  const planned = /strategic business advisory|the initiative aims to help selected enterprises/i;
  const at = paragraphs.findIndex((p) => planned.test(p));
  if (at < 0) return paragraphs;
  return paragraphs.flatMap((p, i) => (i === at ? [LAUNCHED_ADVISORY] : planned.test(p) ? [] : [p]));
}

const WORK_WITH = {
  advisory: {
    title: "Business Advisory",
    text: "Acting CXO services, startup mentoring and IPO readiness support for founders and business owners.",
    link: { ...LINKS.advisory, label: "Explore Business Advisory" },
  },
  speaking: {
    title: "Speaking",
    text: "Keynotes, panels, moderation and workshops for event organisers, colleges and business networks.",
    link: { ...LINKS.speaking, label: "Explore Speaking" },
  },
  shePower: {
    title: "She Power",
    text: "Leadership development, digital skills and networking for women entrepreneurs.",
    link: { label: "Explore She Power", href: "/work/she-power", name: "she_power" },
  },
};

export const WORK_WITH_NISHA_HOME: CopySection = {
  heading: "Work With Nisha",
  items: [WORK_WITH.advisory, WORK_WITH.speaking],
};
export const WORK_WITH_NISHA: CopySection = {
  heading: "Work With Nisha",
  items: [WORK_WITH.advisory, WORK_WITH.speaking, WORK_WITH.shePower],
};

export const ABOUT = {
  heading: "About Nisha Krishnan",
  summary:
    "Nisha Krishnan is a business journalist and woman entrepreneur from Kerala. She began in broadcast journalism in 2002 and founded channeliam.com in 2016.",
};

/* ------------------------------------------------------------------ */
/* Awards, media, testimonials, videos, connect                        */
/* ------------------------------------------------------------------ */

export const AWARDS = {
  heading: "Awards and Recognition",
  intro:
    "Nisha Krishnan is an award-winning journalist from India, recognised for work in journalism, media and entrepreneurship.",
};

export const MEDIA = {
  heading: "Nisha Krishnan in the Media",
  intro: "Press coverage of Nisha’s journalism, entrepreneurship and international programmes.",
};

export const TESTIMONIALS_CLOSING: CopySection = {
  heading: "Work With Nisha",
  links: [LINKS.bookAppointment, { ...LINKS.speaking, label: "Invite Nisha to speak" }],
};

export const VIDEOS_CLOSING: CopySection = {
  heading: "Invite Nisha to Speak",
  paragraphs: ["Keynotes, panel discussions, moderation, fireside chats and workshops."],
  links: [{ ...LINKS.speaking, label: "See Speaking Topics" }],
};

export const CONNECT = {
  heading: "Book an Appointment or Send an Enquiry",
  intro: BOOKING_URL
    ? "Choose a time for an advisory discussion, or send details of your event or collaboration."
    : "Ask for an advisory discussion, or send details of your event or collaboration.",
};

/** Shown on /connect only when a booking page is set. */
export const BOOK_A_TIME: CopySection | undefined = BOOKING_URL
  ? { heading: "Book a Time", links: [{ label: "Choose a Time", href: BOOKING_URL, name: "book_appointment" }] }
  : undefined;

/* ------------------------------------------------------------------ */
/* /speaking                                                           */
/* ------------------------------------------------------------------ */

export const SPEAKING = {
  heading: "Nisha Krishnan, Keynote Speaker on Entrepreneurship and Media",
  intro:
    "Nisha Krishnan is a journalist, media entrepreneur and founder of channeliam.com. She speaks to founders, students, women’s networks and business leaders, drawing on a media career that began in 2002.",
  sections: [
    {
      heading: "Speaking Topics",
      paragraphs: ["Each session can be shaped to your audience, event theme and time slot."],
      items: [
        {
          title: "Women Entrepreneurship and Leadership",
          text: "How women founders can build confidence, visibility and networks. Draws on She Power, her initiative for women’s entrepreneurship.",
          link: { label: "About She Power", href: "/work/she-power", name: "she_power" },
        },
        {
          title: "Building the Startup Ecosystem",
          text: "What founders, campuses, investors and institutions can do for one another, with lessons from years of startup reporting.",
          link: { label: "Kerala’s startup ecosystem", href: "/insights/kerala-startup-ecosystem-guide", name: "article_open" },
        },
        {
          title: "Storytelling for Business Growth",
          text: "How a clear, honest story builds trust and sets a business apart.",
          link: { label: "The art of storytelling", href: "/insights/the-art-of-storytelling", name: "article_open" },
        },
        {
          title: "AI and the Future of Media",
          text: "What AI news presenters and newsroom tools change, and why editorial judgement still matters.",
          link: { label: "How AI is changing digital media", href: "/insights/ai-powered-media", name: "article_open" },
        },
      ],
    },
    { heading: "Formats", paragraphs: ["Keynotes, panel discussions, moderation, fireside chats and workshops."] },
    {
      heading: "Events and Engagements",
      paragraphs: [
        "Recent ecosystem engagements include She Power Summit 2025, a panel on AI in newsrooms and a Gen AI hackathon with Kerala Startup Mission.",
      ],
      images: [PHOTOS.shePowerSummit, PHOTOS.aiNewsrooms, PHOTOS.hackathon],
      links: [
        { label: "See ecosystem engagements", href: "/ecosystem-enabler", name: "ecosystem_explore" },
        { label: "Watch talks and interviews", href: "/videos", name: "videos_view_all" },
        { label: "Read testimonials", href: "/testimonials", name: "testimonials_view_all" },
      ],
    },
    {
      heading: "Invite Nisha to Your Event",
      paragraphs: ["Share your event date, city, audience and preferred topic."],
      links: [{ label: "Send a Speaking Enquiry", href: connectHref("speaking"), name: "speaking_enquiry" }],
    },
  ] satisfies CopySection[],
};

/* ------------------------------------------------------------------ */
/* /work/{slug}                                                        */
/* ------------------------------------------------------------------ */

export interface WorkCopy {
  /** Replaces the CMS heading and introduction. */
  title?: string;
  intro?: string;
  action?: CopyLink;
  /** A rewrite: the CMS "About" text and area of expertise are replaced by `lead`. */
  rewrite?: boolean;
  /** Milestones retold in `lead` are not listed again. */
  hideMilestones?: boolean;
  /** After the featured image. */
  lead?: CopySection[];
  /** Before the closing links. */
  closing?: CopySection[];
}

export const WORK_COPY: Record<string, WorkCopy> = {
  "strategic-business-advisory": {
    title: "Strategic Business Advisor for Founders in India",
    intro:
      "Channeliam Strategic Business Advisory, launched by Nisha Krishnan in 2026, helps businesses plan and carry out their next stage of growth.",
    action: LINKS.bookAppointment,
    rewrite: true,
    lead: [
      {
        heading: "Who It Is For",
        paragraphs: [
          "Founders and business owners who want to expand, sell more, modernise operations or prepare for investment and listing.",
        ],
      },
      {
        heading: "Advisory Services",
        items: [
          {
            title: "Acting CXO Services",
            text: "Experienced professionals take on leadership work for a defined period, without the cost of a full-time hire.",
          },
          {
            title: "Startup Mentoring in Kerala",
            text: "Guidance on positioning, early sales, partnerships and the decisions that come with growth.",
          },
          {
            title: "Growth and Market Expansion",
            text: "Planning for new markets, sales, partnerships and digital transformation.",
          },
          {
            title: "Valuation and IPO Readiness",
            text: "A review of the gaps to close before raising capital or listing.",
            link: {
              label: "IPO readiness checklist",
              href: "/insights/ipo-readiness-checklist-for-founders",
              name: "article_open",
            },
          },
        ],
      },
      {
        heading: "Why Work With Nisha",
        paragraphs: [
          "She brings more than two decades in media and a decade of building channeliam.com, which has produced over 15,000 business stories.",
        ],
      },
      {
        heading: "Frequently Asked Questions",
        items: [
          {
            title: "What does an acting CXO do?",
            text: "An acting CXO leads a business function for an agreed period and is responsible for moving its plan forward.",
          },
        ],
      },
    ],
    closing: [
      {
        heading: "Book a Discussion",
        paragraphs: ["Tell us your business stage and the main challenge."],
        links: [{ label: "Send an Advisory Enquiry", href: connectHref("advisory"), name: "advisory_enquiry" }],
      },
    ],
  },
  "she-power": {
    title: "She Power: Supporting Women Entrepreneurship in India",
    intro:
      "She Power is Nisha Krishnan’s initiative for women’s entrepreneurship, leadership and digital empowerment.",
    action: LINKS.joinShePower,
    rewrite: true,
    hideMilestones: true,
    lead: [
      {
        heading: "Why She Power",
        paragraphs: [
          "Many women founders need better access to knowledge, mentors, visibility and networks. She Power creates platforms for these.",
        ],
      },
      {
        heading: "What She Power Does",
        items: [
          { title: "Leadership Development", text: "Sessions that build confidence and decision-making." },
          { title: "Digital Empowerment", text: "Practical help in using digital tools to run and promote a business." },
          {
            title: "Business Networking for Women in Kerala",
            text: "Meetups and summits where women founders connect with peers, mentors and partners.",
          },
        ],
      },
      {
        heading: "Journey and Impact",
        paragraphs: [
          "In 2020 and 2021, Nisha led She Power with grant support from the U.S. Department of State, addressing challenges women faced.",
        ],
      },
      {
        heading: "Events",
        images: [PHOTOS.shePowerSummit],
        links: [{ label: "See more events", href: "/ecosystem-enabler", name: "ecosystem_explore" }],
      },
    ],
    closing: [
      {
        heading: "Join or Partner With She Power",
        paragraphs: ["Whether you are a founder, mentor or sponsor, send an enquiry."],
        links: [{ ...LINKS.joinShePower, label: "Send an Enquiry" }],
      },
    ],
  },
  channeliam: {
    title: "channeliam.com: Business and Startup Media From Kerala",
    intro:
      "Nisha Krishnan, a digital media founder in India, started channeliam.com in 2016 to bring business-focused journalism to Kerala.",
    lead: [
      { heading: "What channeliam.com Publishes", paragraphs: ["Startup and business stories, interviews and videos."] },
    ],
    closing: [
      {
        heading: "Visit channeliam.com",
        links: [
          { label: "Visit channeliam.com", href: "https://channeliam.com", name: "visit_channeliam" },
          { ...LINKS.advisory, label: "Strategic Business Advisory" },
          { label: "How AI is changing digital media", href: "/insights/ai-powered-media", name: "article_open" },
        ],
      },
    ],
  },
  "i-am-startup-studio": {
    closing: [
      {
        heading: "For Colleges and Students",
        paragraphs: ["Colleges can bring student reporting and founder mentoring to their campus."],
        links: [
          { label: "Contact Nisha", href: connectHref("ecosystem"), name: "contact_nisha" },
          { label: "Nisha’s work in the startup ecosystem", href: "/ecosystem-enabler", name: "ecosystem_explore" },
        ],
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* /ecosystem-enabler                                                  */
/* ------------------------------------------------------------------ */

export const ECOSYSTEM = {
  heading: "Nisha Krishnan, Startup Ecosystem Builder",
  intro:
    "Nisha connects people, ideas and opportunities through industry engagements, business events and collaborations.",
  lead: [
    {
      heading: "What an Ecosystem Builder Does",
      paragraphs: [
        "An ecosystem builder helps founders reach the people, knowledge and support they need, and helps those groups work together.",
      ],
      links: [
        {
          label: "Read the Kerala startup guide",
          href: "/insights/kerala-startup-ecosystem-guide",
          name: "article_open",
        },
      ],
    },
    {
      heading: "How Nisha Contributes",
      items: [
        {
          title: "Founder Stories",
          text: "channeliam.com gives entrepreneurs visibility and shares what they have learned.",
          link: { label: "About channeliam.com", href: "/work/channeliam", name: "channeliam" },
        },
        {
          title: "Campus Entrepreneurship",
          text: "I AM Startup Studio has engaged more than 45 colleges and 3,500 students.",
          link: { label: "About I AM Startup Studio", href: "/work/i-am-startup-studio", name: "startup_studio" },
        },
        {
          title: "Women Founders",
          text: "She Power creates learning and networking platforms.",
          link: { label: "About She Power", href: "/work/she-power", name: "she_power" },
        },
      ],
    },
  ] satisfies CopySection[],
  closing: [
    {
      heading: "Collaborate With Nisha",
      paragraphs: ["Have a programme, event or partnership in mind?"],
      links: [{ label: "Start a Conversation", href: connectHref("ecosystem"), name: "collaborate" }],
    },
  ] satisfies CopySection[],
};

/** /editorial-insights and /blog: the pages they support. */
export const EXPLORE_TOPICS: CopySection = {
  heading: "Explore Nisha’s Work",
  items: [
    WORK_WITH.advisory,
    WORK_WITH.speaking,
    {
      title: "Startup Ecosystem",
      text: "How Nisha connects founders, campuses, institutions and experts.",
      link: { label: "Explore the ecosystem", href: "/ecosystem-enabler", name: "ecosystem_explore" },
    },
  ],
};
