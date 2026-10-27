import { privacyPage } from "@/lib/content/legal";
import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export const generateMetadata = () => legalMetadata(privacyPage);

export default function PrivacyPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: privacyPage.title, path: privacyPage.path }]} />
      <LegalPage page={privacyPage} />
    </>
  );
}
