import { Suspense } from "react";
import { redirect } from "next/navigation";

import ProfileDetailsForm from "@/app/[locale]/(main)/profile/ProfileDetailsForm";
import { checkSession } from "@/db/helper";
import { isUserProfileComplete } from "@/lib/common/auth";

export default function ProfileEditPage() {
  return (
    <Suspense fallback={null}>
      <ProfileEditPageContent />
    </Suspense>
  );
}

async function ProfileEditPageContent() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  if (!(await isUserProfileComplete(session.user))) {
    redirect("/profile?onboarding=true");
  }

  return <ProfileDetailsForm phone={session.user.phone} mode="edit" />;
}
