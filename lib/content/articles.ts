import type { Insight, MediaAsset } from "@/types/content";
import { withCloudinaryTransformation } from "@/lib/cloudinary/url";
import { LINKS, PAGE_SEO, PHOTOS, connectHref } from "./page-copy";

/**
 * Articles written from the client's content document. They are merged with the CMS articles in
 * lib/content/index.ts; a CMS article published with the same slug replaces the one here, so any
 * of them can move to the CMS later at the same address. Sections the document leaves for Nisha to
 * complete are omitted (docs/pending-content.md).
 */

const PUBLISHED = "2026-12-28";

/** Article covers are 13:5 — Cloudinary crops around the people in the photograph. */
const cover = (photo: MediaAsset): MediaAsset => ({
  ...photo,
  url: withCloudinaryTransformation(photo.url, "c_fill,ar_13:5,g_auto"),
  height: Math.round(((photo.width ?? 1200) * 5) / 13),
  caption: undefined,
});

type Source = Pick<Insight, "slug" | "title" | "excerpt" | "category" | "tags" | "body"> & { photo: MediaAsset };

const SOURCES: Source[] = [
  {
    slug: "ipo-readiness-checklist-for-founders",
    title: "IPO Readiness: A Checklist for Founders",
    excerpt: "The finances, governance, compliance, team and story to prepare well before you file.",
    category: "Business Strategy & Leadership",
    tags: ["IPO Readiness", "Business Growth"],
    photo: PHOTOS.advisory,
    body: `
<p>An IPO is not only a fundraise. It opens your company to public scrutiny, so preparation should start well before you file.</p>
<h2>What IPO Readiness Means</h2>
<p>It means your numbers, people and processes can stand up to regulators and investors. Eligibility rules are set by SEBI and the stock exchanges, including separate SME platforms.</p>
<h2>The Checklist</h2>
<h3>Clean Financials</h3>
<p>Keep audited accounts, clear revenue records and documented related-party transactions.</p>
<h3>Governance and Board</h3>
<p>Build a board with independent voices and working committees.</p>
<h3>Compliance and Legal</h3>
<p>Resolve pending filings, contracts, ownership of intellectual property and shareholding records.</p>
<h3>Team and Systems</h3>
<p>Put a capable finance lead, internal controls and reliable reporting in place.</p>
<h3>Your Company Story</h3>
<p>Explain plainly how you earn, why you will grow and what the risks are. Our guide to <a href="/insights/the-art-of-storytelling">business storytelling</a> can help you shape it.</p>
<h2>Where Founders Should Start</h2>
<p>Run a gap review, rank the gaps and set owners and dates. Confirm requirements with a merchant banker, lawyer and auditor.</p>
<p>IPO readiness is one of the areas covered by <a href="${LINKS.advisory.href}">Channeliam Strategic Business Advisory</a>. <a href="${connectHref("advisory")}">Book a readiness discussion</a>.</p>`,
  },
  {
    slug: "journalist-turned-entrepreneur",
    title: "From Journalist to Entrepreneur: Nisha Krishnan’s Journey",
    excerpt: "From a television newsroom in 2002 to founding channeliam.com in 2016, and what came next.",
    category: "Business & Entrepreneurship",
    tags: ["Entrepreneurship", "Journalism"],
    photo: PHOTOS.newsroom,
    // Between the document's lines, only facts already published on /about are used.
    body: `
<p>Nisha Krishnan began in broadcast journalism in 2002. In 2016 she founded channeliam.com, a digital media startup focused on business and innovation.</p>
<h2>The Newsroom Years</h2>
<p>She started with Jeevan TV and went on to earn recognition including the Laadli Media Award and the Kerala State Media Award. Her work spanned news presentation, reporting, editorial leadership and television production. See her <a href="/awards">awards and recognition</a>.</p>
<h2>Building a Bootstrapped Media Company</h2>
<p><a href="/work/channeliam">channeliam.com</a> began without outside funding and has since produced more than 15,000 business stories. It covers entrepreneurship, startups, business innovation and emerging technologies.</p>
<h2>What Came Next</h2>
<p>Her work grew to include <a href="/work/i-am-startup-studio">I AM Startup Studio</a>, <a href="/work/she-power">She Power</a> and <a href="${LINKS.advisory.href}">Channeliam Strategic Business Advisory</a>.</p>
<p>Read more <a href="/about">about Nisha Krishnan</a> and the milestones along the way.</p>`,
  },
  {
    slug: "kerala-startup-ecosystem-guide",
    title: "Kerala’s Startup Ecosystem: What Founders Should Know",
    excerpt: "Where founders in Kerala can find public support, incubators, mentors, funding routes and networks.",
    category: "Business & Entrepreneurship",
    tags: ["Startups", "Kerala", "Entrepreneurship"],
    photo: PHOTOS.hackathon,
    body: `
<p>Kerala offers founders public support, campus talent and active business networks. Knowing where to go first saves time.</p>
<h2>Who Makes Up the Ecosystem</h2>
<p>Founders, the Kerala Startup Mission, incubators, colleges, investors, industry bodies and media each play a part.</p>
<h2>Where to Find Support</h2>
<h3>Government Programmes</h3>
<p>Start with Kerala Startup Mission and check its current schemes and eligibility.</p>
<h3>Incubators and Campuses</h3>
<p>Use them for mentoring, workspace and early teammates. <a href="/work/i-am-startup-studio">I AM Startup Studio</a> is one example of work that connects campuses with industry.</p>
<h3>Funding Routes</h3>
<p>Compare bootstrapping, grants, angel investment and venture capital against your stage.</p>
<h2>How to Get Started</h2>
<p>Test the problem with customers, find a mentor and join founder events. Women founders can also look at <a href="/work/she-power">She Power</a>.</p>
<p>See how Nisha works with <a href="/ecosystem-enabler">Kerala’s startup ecosystem</a>, or read about <a href="${LINKS.advisory.href}">business advisory and startup mentoring</a>.</p>`,
  },
  {
    slug: "what-is-constructive-journalism",
    title: "What Constructive Journalism Means in Practice",
    excerpt: "How constructive journalism differs from positive news, and three questions to ask of any story.",
    category: "Media & Journalism",
    tags: ["Journalism", "Media"],
    photo: PHOTOS.laadliAward,
    body: `
<p>Constructive journalism reports problems accurately and also examines responses to them. It keeps the same standards of evidence.</p>
<h2>How It Differs From Positive News</h2>
<p>Positive news picks pleasant stories. Constructive reporting asks what is being tried, what works and what its limits are.</p>
<h2>Why It Matters for Business Reporting</h2>
<p>Stories about how enterprises solve problems can inform other founders and build trust with readers. This is the kind of reporting <a href="/work/channeliam">channeliam.com</a> was founded to do.</p>
<h2>Three Questions to Ask of a Story</h2>
<h3>What Is the Evidence?</h3>
<p>Check claims and figures with independent sources.</p>
<h3>What Response Is Being Tried?</h3>
<p>Show who is acting and how.</p>
<h3>What Are the Limits?</h3>
<p>Say what has not worked or is still unknown.</p>
<p>The same care applies when new tools enter the newsroom: read <a href="/insights/ai-powered-media">how AI is changing digital media</a>.</p>`,
  },
  {
    slug: "ai-powered-media",
    title: "How AI Is Changing Digital Media",
    excerpt: "Where AI helps a newsroom, the risks to manage and why editors stay responsible for what is published.",
    category: "Media & Journalism",
    tags: ["AI", "Media", "Journalism"],
    photo: PHOTOS.aiNewsrooms,
    // The interview is documented by the two linked reports (both already listed on /media).
    body: `
<p>AI now assists with production, presentation and distribution. Editors remain responsible for what gets published.</p>
<h2>Where AI Helps a Newsroom</h2>
<p>It can speed up transcription, translation, first drafts, video presentation and content distribution.</p>
<h2>AI News Presenters</h2>
<p><a href="/work/channeliam">Channeliam</a> adopted AI news presenters and newsroom tools under Nisha’s leadership. In 2023, its AI presenter interviewed Kerala minister P. A. Muhammad Riyas, as reported by <a href="https://www.cnbctv18.com/technology/ai-makes-history-minister-interviewed-by-ai-presenter-for-the-first-time-17350861.htm">CNBC-TV18</a> and <a href="https://yourstory.com/2023/07/ai-interview-kerala-minister-pa-muhammad-riyas">YourStory</a>.</p>
<h2>Risks to Manage</h2>
<h3>Accuracy</h3>
<p>A person should check facts, names and quotes before publishing.</p>
<h3>Transparency</h3>
<p>Tell the audience when a presenter or visual is AI-generated.</p>
<h3>Consent and Rights</h3>
<p>Use faces, voices and material only with permission.</p>
<h2>What Media Founders Can Do Now</h2>
<p>Start with one repetitive task, set review rules and measure the result. The standards do not change: see <a href="/insights/what-is-constructive-journalism">what constructive journalism means in practice</a>.</p>`,
  },
];

export const ARTICLES: Insight[] = SOURCES.map(({ photo, ...a }, i) => ({
  ...a,
  id: `site-${a.slug}`,
  order: i,
  published: true,
  featured: false,
  publishedAt: PUBLISHED,
  coverImage: cover(photo),
  seo: PAGE_SEO[`/insights/${a.slug}`],
}));

/** Extra sections for the existing CMS storytelling article, added after its published text. */
const STORYTELLING_EXTRA = `
<h2>How to Build Your Brand Story</h2>
<p>Start with the problem you solve, who you solve it for and why you began. Support each claim with a real example.</p>
<h3>1. Name the Problem</h3>
<p>Describe the problem the way a customer would. “We offer integrated logistics solutions” says little. “Small exporters were losing orders because nobody could tell them where their shipment was” gives the reader a situation they recognise, and a reason to keep reading.</p>
<h3>2. Choose One Person to Write For</h3>
<p>A story for everyone rarely moves anyone. Picture one customer: their work, what they worry about and what they have already tried. Write to that person, and the people like them will see themselves in it.</p>
<h3>3. Explain Why You Began</h3>
<p>The reason a business exists is often its most memorable part, and the one competitors cannot copy. It does not need to be dramatic. A gap you noticed at work or a customer nobody was serving is enough, as long as it is true.</p>
<h3>4. Prove It With a Real Example</h3>
<p>Replace adjectives with evidence. Instead of “trusted by many”, describe one customer, what changed for them and how you know. Ask permission before you use a name, and keep the figures accurate.</p>
<h3>5. Say What Comes Next</h3>
<p>Close with where the business is going and what the reader can do now: visit, call, subscribe or send an enquiry.</p>
<h2>An Example: channeliam.com</h2>
<p><a href="/work/channeliam">channeliam.com</a> shows how the parts fit together. The gap was business-focused journalism in Kerala. The audience was entrepreneurs, startups and the people who support them. The founder had worked in broadcast journalism since 2002 and started the platform in 2016 without outside funding. The evidence is the work itself: more than 15,000 business stories in its first decade. Read <a href="/insights/journalist-turned-entrepreneur">how Nisha moved from journalism to entrepreneurship</a>.</p>
<h2>A Simple Way to Draft It</h2>
<p>If a blank page is the obstacle, answer these five questions in one or two plain sentences each. Together they make a first draft.</p>
<ol>
<li>Who is the customer, and what were they struggling with?</li>
<li>What did you notice that others had missed?</li>
<li>What did you decide to build, and what did you choose not to do?</li>
<li>What has changed for one real customer since?</li>
<li>What are you working towards next?</li>
</ol>
<p>Read the draft aloud. If a sentence sounds like a brochure, rewrite it the way you would say it to a friend. Then ask someone outside the company to tell the story back to you. The parts they remember are the parts that work. The parts they skip can usually go.</p>
<p>Keep the draft open to change. A business that has just begun tells a story about the problem and the people behind it. A few years later the same business can talk about customers, results and lessons. Review the story whenever the product, the market or the audience changes, and remove any claim that is no longer accurate.</p>
<h2>Common Mistakes to Avoid</h2>
<ul>
<li><strong>Making the company the hero.</strong> The customer is the main character. The business is what helps them succeed.</li>
<li><strong>Leaving out the difficulty.</strong> A story with no setbacks sounds like an advertisement. An honest account of what went wrong earns trust.</li>
<li><strong>Telling a different story everywhere.</strong> Your website, sales pitch and social media should agree on who you are and why you matter.</li>
<li><strong>Claiming more than you can show.</strong> One accurate example is stronger than five large promises.</li>
</ul>
<h2>Where to Use Your Story</h2>
<p>Begin with your website’s About page, then carry the same story into sales conversations, investor presentations, hiring and media interviews. Change the length and the emphasis for each audience, but keep the facts the same. Investors will want to know how the business earns and grows, which is also part of <a href="/insights/ipo-readiness-checklist-for-founders">preparing a company for an IPO</a>.</p>
<h2>Frequently Asked Questions</h2>
<h3>What is brand storytelling?</h3>
<p>It is explaining who you are and why you matter through true, relatable stories.</p>
<p>If you want help with positioning and growth, see <a href="${LINKS.advisory.href}">Channeliam Strategic Business Advisory</a>.</p>`;

/** Adds the extra sections to the storytelling article, unless the CMS text already has them. */
export function withArticleExtras(article: Insight): Insight {
  if (article.slug !== "the-art-of-storytelling" || /How to Build Your Brand Story/i.test(article.body ?? "")) return article;
  return { ...article, body: `${article.body ?? ""}${STORYTELLING_EXTRA}` };
}
