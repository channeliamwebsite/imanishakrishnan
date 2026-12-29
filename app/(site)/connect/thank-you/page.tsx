import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "@/components/layout/PageIntro";
import { Button } from "@/components/ui/Button";

/** Shown after an enquiry is sent. Never indexed and not in the sitemap. */
export async function generateMetadata(): Promise<Metadata> {
  return {
    ...(await pageMetadata({
      title: "Thank You",
      description: "Your enquiry has been sent.",
      path: "/connect/thank-you",
    })),
    robots: { index: false, follow: true },
  };
}

/**
 * The confirmation page for /connect. The conversion event (contact_form_success) is pushed by the
 * form after the server confirms the enquiry — not here, so reloading this page counts nothing.
 */
export default function ThankYouPage() {
  return (
    <section className="section-y">
      <div className="container-site">
        <PageIntro
          label="Enquiry Sent"
          title="Thank You"
          intro="Your enquiry has been sent. We’ll reply to the email address you gave as soon as possible."
        />
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <Button href="/editorial-insights">Watch Editorial Insights</Button>
          <Button href="/" variant="text">
            Back to Home
          </Button>
        </div>
      </div>
    </section>
  );
}
