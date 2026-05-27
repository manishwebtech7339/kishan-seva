import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  Add01Icon,
  Store04Icon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Card, CardContent } from "@/components/ui/card";
import { checkSession } from "@/db/helper";

import ProfilePageShell from "../ProfilePageShell";

const helpIcons = [UserIcon, Add01Icon, Store04Icon, TransactionHistoryIcon];

export default function ProfileHelpCenterPage() {
  return (
    <Suspense fallback={null}>
      <ProfileHelpCenterPageContent />
    </Suspense>
  );
}

async function ProfileHelpCenterPageContent() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const t = await getTranslations("Profile");
  const helpItems = [
    {
      title: t("helpCenter.items.profileTitle"),
      description: t("helpCenter.items.profileDescription"),
    },
    {
      title: t("helpCenter.items.otpTitle"),
      description: t("helpCenter.items.otpDescription"),
    },
    {
      title: t("helpCenter.items.shopsTitle"),
      description: t("helpCenter.items.shopsDescription"),
    },
    {
      title: t("helpCenter.items.transactionsTitle"),
      description: t("helpCenter.items.transactionsDescription"),
    },
  ];

  return (
    <ProfilePageShell contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5">
      <div className="space-y-4">
        <p className="px-1 text-sm text-muted-foreground">
          {t("helpCenter.description")}
        </p>

        {helpItems.map((item, index) => (
          <Card key={item.title} className="shadow-sm">
            <CardContent className="flex items-start gap-4">
              <div className="grid size-12 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
                <HugeiconsIcon icon={helpIcons[index] ?? UserIcon} size={20} />
              </div>

              <div className="space-y-1">
                <h2 className="text-base">{item.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </ProfilePageShell>
  );
}
