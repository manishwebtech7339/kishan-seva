import { Suspense } from "react";
import { redirect } from "next/navigation";

import { checkSession } from "@/db/helper";

import NotificationSettings from "../NotificationSettings";
import ProfilePageShell from "../ProfilePageShell";

export default function ProfileNotificationsPage() {
  return (
    <Suspense fallback={null}>
      <ProfileNotificationsPageContent />
    </Suspense>
  );
}

async function ProfileNotificationsPageContent() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  return (
    <ProfilePageShell contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5">
      <NotificationSettings />
    </ProfilePageShell>
  );
}
