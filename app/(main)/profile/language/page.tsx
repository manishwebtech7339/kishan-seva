import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { checkSession } from "@/db/helper";

import LanguageSettings from "../LanguageSettings";
import ProfilePageShell from "../ProfilePageShell";

export default async function ProfileLanguagePage() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const t = await getTranslations("Profile");

  return (
    <ProfilePageShell
      title={t("language.title")}
      backHref="/profile"
      backLabel={t("common.backToProfile")}
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <LanguageSettings />
    </ProfilePageShell>
  );
}
