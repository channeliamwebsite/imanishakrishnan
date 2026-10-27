import { termsPage } from "@/lib/content/legal";
import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const generateMetadata = () => legalMetadata(termsPage);

export default function TermsPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: termsPage.title, path: termsPage.path }]} />
      <LegalPage page={termsPage} />
    </>
  );
}
