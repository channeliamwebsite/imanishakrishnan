"use client";

import { AdminPageHeader } from "@/components/admin/AdminShell";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { AVATAR_FIELDS } from "@/lib/cms/forms";

export default function AvatarAdminPage() {
  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Avatar Video"
        description="The “Meet My Avatar” video. It is not currently shown on the site: the button was removed from the homepage hero. Saved settings are kept."
      />
      <SectionEditor section="avatar" title="Avatar video" fields={AVATAR_FIELDS} />
    </div>
  );
}
