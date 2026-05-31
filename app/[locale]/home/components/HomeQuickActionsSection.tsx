import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Add01Icon,
  DatabaseImportIcon,
  Store04Icon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { dbConnect } from "@/db";
import { ShopModel } from "@/db/schemas";
import { Button } from "@/components/ui/button";

type HomeQuickActionsSectionProps = {
  userId: string;
};

export default async function HomeQuickActionsSection({
  userId,
}: HomeQuickActionsSectionProps) {
  const t = await getTranslations("Home");

  await dbConnect();

  const shopCount = await ShopModel.countDocuments({
    ownerId: userId,
  });

  const shopHelperText =
    shopCount > 0
      ? t("dashboard.quickActions.helperWithShops", { count: shopCount })
      : t("dashboard.quickActions.helperWithoutShops");
  const quickActions = [
    {
      href: "/transactions/new",
      label: t("dashboard.quickActions.addTransaction"),
      icon: Add01Icon,
      variant: "default" as const,
    },
    {
      href: "/transactions",
      label: t("dashboard.quickActions.viewLedger"),
      icon: TransactionHistoryIcon,
      variant: "outline" as const,
    },
    {
      href: "/transactions/import/khatabook",
      label: t("dashboard.quickActions.importKhatabook"),
      // description: t("dashboard.quickActions.importKhatabookDescription"),
      icon: DatabaseImportIcon,
      variant: "outline" as const,
    },
    {
      href: "/my-shops",
      label: t("dashboard.quickActions.manageShops"),
      icon: Store04Icon,
      variant: "outline" as const,
    },
    {
      href: "/profile",
      label: t("dashboard.quickActions.editProfile"),
      icon: UserIcon,
      variant: "outline" as const,
    },
  ];

  return (
    <section className="space-y-3 px-1">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg">{t("dashboard.quickActions.title")}</h2>
          <p className="mt-1 text-muted-foreground">{shopHelperText}</p>
        </div>
      </div>

      <div className="-mx-1 overflow-x-auto pb-2">
        <div className="flex min-w-max gap-3 px-1">
          {quickActions.map((action) => (
            <Button
              key={action.href}
              asChild
              variant={action.variant}
              size="sm"
              className="h-auto min-h-9 justify-start py-2"
            >
              <Link href={action.href} className="max-w-52">
                <HugeiconsIcon icon={action.icon} size={18} />
                <span className="flex flex-col items-start gap-0.5 text-left">
                  <span>{action.label}</span>
                  {/* {"description" in action ? (
                    <span className="whitespace-normal text-xs font-normal leading-snug text-muted-foreground">
                      {action.description}
                    </span>
                  ) : null} */}
                </span>
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
