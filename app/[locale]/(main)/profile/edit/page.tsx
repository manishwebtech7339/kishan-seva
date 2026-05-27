import { redirect } from "next/navigation";
import { connection } from "next/server";

import ProfileDetailsForm from "@/app/[locale]/(main)/profile/ProfileDetailsForm";
import { checkSession } from "@/db/helper";
import { isUserProfileComplete } from "@/lib/common/auth";

export default async function ProfileEditPage() {
  await connection();

  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  if (!(await isUserProfileComplete(session.user))) {
    redirect("/profile?onboarding=true");
  }

  return <ProfileDetailsForm phone={session.user.phone} mode="edit" />;
}
