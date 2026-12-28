# Analytics — Google Tag Manager + GA4

**Container:** `GTM-TKHN4RL5` (loaded once, public pages only — `components/analytics/GoogleTagManager.tsx`,
`app/(site)/layout.tsx`; the admin and CMS preview are not tracked).
**GA4:** configured *inside GTM* — no gtag.js in the code. The GA4 Measurement ID (`G-…`) comes from
GA4 → Admin → Data streams → Web → `iamnisha.in`.

The site pushes the events below to `window.dataLayer` (`lib/analytics.ts`). GTM turns them into GA4
events. Nothing in the code sends personal data (no names, emails, phone numbers, messages or URL
query strings).

## Events pushed by the site

| dataLayer `event` | When | Parameters |
|---|---|---|
| `cta_click` | Click on a tagged CTA (`data-analytics-cta`) | `cta_name`, `cta_location`, `destination`, `page_path` |
| `navigation_click` | Header, mobile-menu and footer navigation links | `nav_location` (`header` / `mobile_menu` / `footer`), `destination`, `page_path` |
| `outbound_click` | Other links to external sites | `destination`, `cta_location`, `page_path` — **do not send to GA4** if Enhanced Measurement "Outbound clicks" is on (it already records them) |
| `mobile_menu_open` / `mobile_menu_close` | Menu button | `page_path` |
| `video_start` | A video player opens (gallery, editorial, ecosystem) | `content_type`, `video_provider`, `video_id`, `video_title`, `page_path` |
| `contact_topic_select` | A topic card on /connect | `form_name`, `enquiry_category` |
| `contact_form_start` | First interaction with the enquiry form | `form_name` |
| `contact_form_submit` | A valid form is sent (attempt — **not** a lead) | `form_name`, `enquiry_category` |
| `contact_form_error` | Validation, server or network error | `form_name`, `error_type`, `error_fields` (field names only) |
| `contact_form_success` | **Only** after the server confirmed the enquiry was saved (not for spam-trap or email-only outcomes); once per page view | `form_name`, `enquiry_category` |

`cta_name` values: `connect` (header / mobile_menu / footer_cta), `send_enquiry`, `email`,
`social_linkedin|facebook|x|instagram|youtube`, `media_view_all`,
`awards_view_all`, `ecosystem_explore`, `work_learn_more`, `article_open`, `insights_view_all`, and `work_{slug}` for the button on a work
detail page (e.g. `work_she_power`, `work_strategic_business_advisory`).

Enquiry and page CTAs (`lib/content/page-copy.ts`):

| `cta_name` | Button | Goes to |
|---|---|---|
| `book_appointment` | Book an Appointment (home, advisory, testimonials) | booking page if set, otherwise `/connect?topic=advisory` |
| `advisory_enquiry` | Send an Advisory Enquiry | `/connect?topic=advisory` |
| `book_speaker`, `speaking_enquiry` | Book Nisha to Speak, Send a Speaking Enquiry | `/connect?topic=speaking` |
| `join_she_power` | Join She Power | `/connect?topic=ecosystem` |
| `collaborate`, `contact_nisha` | Start a Conversation, Contact Nisha | `/connect?topic=ecosystem` |
| `business_advisory`, `speaking`, `she_power`, `channeliam`, `startup_studio`, `visit_channeliam` | links between pages | the page |

`hero_primary` and `hero_secondary` are now `book_appointment` and `business_advisory` with `cta_location` = `hero`:
update any GTM trigger or GA4 report that filters on the old names.

After a successful enquiry the visitor is sent to `/connect/thank-you`. **Do not** add a second
conversion on that page view: `contact_form_success` already records it.
To report enquiries by type, filter `generate_lead` by `enquiry_category` (`speaking`, `advisory`, …).

Left to **GA4 Enhanced Measurement** (no custom code, avoids duplicates): page views including
client-side navigation, scrolls, outbound clicks, file downloads, site search.

## Set up in Google Tag Manager (manual — not configurable from this repository)

### 1. Google tag (GA4 configuration)
- Tags → New → **Google tag** → Tag ID: your `G-…` Measurement ID.
- Trigger: **Initialization – All Pages**. (Consent: see "Consent" below.)
- This sends the first `page_view`. In GA4 → Admin → Data streams → Enhanced measurement, keep
  **Page views → "Page changes based on browser history events"** ON so in-site navigation is
  counted. Do **not** add a separate page-view tag or a History Change trigger as well (duplicates).

### 2. Variables (Variables → User-Defined → New → Data Layer Variable, version 2)
`dlv - cta_name` (`cta_name`), `dlv - cta_location`, `dlv - destination`, `dlv - nav_location`,
`dlv - page_path`, `dlv - form_name`, `dlv - enquiry_category`, `dlv - error_type`,
`dlv - error_fields`, `dlv - video_title`, `dlv - video_provider`.

### 3. Triggers (Triggers → New → Custom Event)
- `CE - cta_click` — Event name `cta_click`
- `CE - navigation_click` — `navigation_click`
- `CE - mobile_menu` — `mobile_menu_open|mobile_menu_close`, **Use regex matching** ✓
- `CE - video_start` — `video_start`
- `CE - contact_form` — `contact_form_start|contact_form_submit|contact_form_error`, regex ✓
- `CE - contact_form_success` — `contact_form_success`

### 4. GA4 Event tags (Tags → New → Google Analytics: GA4 Event, Measurement ID = your `G-…`)
| Tag | Event name | Parameters | Trigger |
|---|---|---|---|
| GA4 - cta_click | `cta_click` | cta_name, cta_location, destination | CE - cta_click |
| GA4 - navigation_click | `navigation_click` | nav_location, destination | CE - navigation_click |
| GA4 - mobile menu | `{{Event}}` | — | CE - mobile_menu |
| GA4 - video_start | `video_start` | video_title, video_provider | CE - video_start |
| GA4 - contact form | `{{Event}}` | form_name, enquiry_category, error_type, error_fields | CE - contact_form |
| **GA4 - generate_lead** | **`generate_lead`** | form_name, enquiry_category | **CE - contact_form_success** |

Video completion: Triggers → New → **YouTube Video** (Start, Complete; "Add JavaScript API support to all
YouTube videos" ✓) → GA4 Event tag `video_complete` with `{{Video Title}}`. The embeds already include
`enablejsapi=1`. If you enable GA4's own "Video engagement" Enhanced Measurement instead, do not
create the GTM `video_start` tag (it would duplicate).

### 5. Preview, verify, publish
1. **Preview** → `https://iamnisha.in/` → Tag Assistant connects.
2. Check: one Google tag on load; click Connect (cta_click), open the mobile menu, play a video,
   navigate between pages (page_view per page, no doubles).
3. On /connect: submit an empty form → only `contact_form_error`, **no** generate_lead. Send one
   approved test enquiry → exactly one `contact_form_success` → one **generate_lead**.
4. GA4 → Admin → **DebugView** shows the same events.
5. **Submit / Publish** the container (with a version name). Nothing goes live before this.

## GA4 conversion (key event)
GA4 → Admin → **Events** (after `generate_lead` has been received once) → mark **generate_lead** as a
**key event**. Optionally register custom dimensions (Admin → Custom definitions): `cta_name`,
`cta_location`, `nav_location`, `enquiry_category`, `form_name` (event scope).

## Consent
The site has no cookie-consent banner or Consent Mode today. If visitors from regions that require
consent (e.g. EU/UK) matter, add a consent platform (a GTM template such as a CMP) and Consent Mode v2
before relying on the data, and mention analytics cookies in the Privacy Policy — it does not today.
