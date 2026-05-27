import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { Card, CardContent } from "@/components/ui/card";
import { checkSession } from "@/db/helper";

import ProfilePageShell from "../ProfilePageShell";

export default function ProfilePrivacyPolicyPage() {
  return (
    <Suspense fallback={null}>
      <ProfilePrivacyPolicyPageContent />
    </Suspense>
  );
}

async function ProfilePrivacyPolicyPageContent() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const t = await getTranslations("Profile");
  const sections = [
    {
      title: t("privacy.sections.accountTitle"),
      description: t("privacy.sections.accountDescription"),
    },
    {
      title: t("privacy.sections.usageTitle"),
      description: t("privacy.sections.usageDescription"),
    },
    {
      title: t("privacy.sections.notificationsTitle"),
      description: t("privacy.sections.notificationsDescription"),
    },
    {
      title: t("privacy.sections.controlTitle"),
      description: t("privacy.sections.controlDescription"),
    },
  ];

  return (
    <ProfilePageShell contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5">
      <div className="space-y-4">
        <p className="px-1 text-sm text-muted-foreground">
          {t("privacy.description")}
        </p>

        {sections.map((section) => (
          <Card key={section.title} className="shadow-sm">
            <CardContent className="space-y-2">
              <h2 className="text-base">{section.title}</h2>
              <p className="text-sm text-muted-foreground">
                {section.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </ProfilePageShell>
  );
}
