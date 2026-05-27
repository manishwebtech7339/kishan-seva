import { Suspense } from "react";
import { redirect } from "next/navigation";

import { checkSession } from "@/db/helper";

import LanguageSettings from "../LanguageSettings";
import ProfilePageShell from "../ProfilePageShell";

export default function ProfileLanguagePage() {
  return (
    <Suspense fallback={null}>
      <ProfileLanguagePageContent />
    </Suspense>
  );
}

async function ProfileLanguagePageContent() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  return (
    <ProfilePageShell contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5">
      <LanguageSettings />
    </ProfilePageShell>
  );
}
