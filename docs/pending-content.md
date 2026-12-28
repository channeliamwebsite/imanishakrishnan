# Content waiting for confirmation

Items the content document marks **[Confirm]** or **[Add]**. None of them is on the site: the section or
question is left out until the answer is supplied. Page copy is in `lib/content/page-copy.ts`, the new
articles in `lib/content/articles.ts`; photographs, events, awards, press, videos and testimonials are in the CMS.

## New pages

| Page | Needed |
|---|---|
| Speaking | Nisha's role at She Power Summit 2025, the AI in newsrooms panel and the Gen AI hackathon, with year and city |
| Speaking | 2–3 organiser testimonials with name, role and permission ("What Organisers Say") |
| Speaking | FAQ: where she is available, languages, notice period |
| Journalist to entrepreneur | Why she started channeliam.com, in her own words |
| Journalist to entrepreneur | Two real challenges and how she handled them |
| Journalist to entrepreneur | Three lessons for first-time founders, each with an example |
| Kerala startup ecosystem | Three common challenges from Nisha's reporting, with examples |
| Constructive journalism | One channeliam.com example and a short comment from Nisha ("Nisha's Approach") |
| AI-powered media | Video of the AI presenter and what was learned. Confirm the example used: the 2023 AI presenter interview with minister P. A. Muhammad Riyas, taken from the CNBC-TV18 and YourStory reports already linked on /media |
| All five articles | Confirm the publication date (28 December 2026) and the categories |

## Existing pages

| Page | Needed |
|---|---|
| Business Advisory | Confirm the "How It Works" steps: discovery discussion, business review, agreed growth plan, execution support |
| Business Advisory | FAQ: locations and online options; how fees are set |
| She Power | Programme count, participants, places and one member story |
| She Power | She Power Summit 2025: date, city, highlights, more photographs |
| She Power | FAQ: who can join; whether there is a fee |
| Ecosystem | One or two sentences with date and place for each of the seven events (Admin → Ecosystem Enabler & events) |
| Channeliam | Languages and formats published |
| I AM Startup Studio | How colleges and students join |
| Awards | Year and issuing body for each award; one line each for Yuva Prathibha Puraskaram, Media Influencer Award and Young Achievers Award, which are shown only as images |
| Media | Date and one-line summary for each clipping (Admin → Media & Press; both appear automatically) |
| Testimonials | Text, name, role and permission for the best testimonials (they are images today) |
| Videos | Two lines under each video (Admin → Videos → Description; appears automatically) |
| Storytelling article | Review the added text; replace the generic examples with real client or newsroom examples if available |
| Connect | Calendar booking link. Set `NEXT_PUBLIC_BOOKING_URL` in Vercel: "Book a Time" appears and every "Book an Appointment" button opens it. Until then they open the enquiry form |

## Decisions

- **Stock photograph.** The Business Advisory cover (also used on the IPO article) looks like a stock image. A photograph of Nisha with founders would be stronger.
- **Navigation.** Speaking is in the footer and linked from Home, About, Videos and Testimonials. The header menu is managed in the CMS (Admin → Site settings): add `/speaking` there.
- **Text now kept in code.** Page headings, introductions and search titles for the pages in the document no longer follow the matching CMS fields. The homepage hero name, identity line, introduction and both buttons are included.
