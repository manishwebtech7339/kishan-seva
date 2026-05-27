import { redirect } from "next/navigation";
import { connection } from "next/server";

import { checkSession } from "@/db/helper";

import LanguageSettings from "../LanguageSettings";
import ProfilePageShell from "../ProfilePageShell";

export default async function ProfileLanguagePage() {
  await connection();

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
