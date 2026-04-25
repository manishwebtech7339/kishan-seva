import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon,
  Shop,
  Tractor,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { AuthUserModel } from "@/db/schemas";
import { getPostAuthRedirectPath } from "@/lib/common/auth";

export default async function Home() {
  const session = await checkSession();

  if (session?.user) {
    await dbConnect();

    const user = await AuthUserModel.findOne({
      id: session.user.id,
    })
      .select("name phone address -_id")
      .lean();

    redirect(getPostAuthRedirectPath(user ?? session.user));
  }

  const t = await getTranslations("AuthStart");

  return (
    <MobileContainer>
      <>
        <div className="flex flex-col items-center text-center">
          <Badge className="mb-6">{t("badge")}</Badge>
          <h1>
            {t("titleBefore")}{" "}
            <span className="text-primary italic">{t("titleAccent")}</span>{" "}
            {t("titleAfter")}
          </h1>
          <p className="mt-3 text-muted-foreground">{t("description")}</p>
        </div>

        <div className="mt-8 overflow-hidden rounded-[2rem] border border-border/70 bg-gradient-to-br from-primary/15 via-background to-secondary/20 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <small className="font-black uppercase text-primary">
                {t("featureBadge")}
              </small>
              <h2 className="mt-3">{t("featureTitle")}</h2>
              <p className="mt-2 text-muted-foreground">
                {t("featureDescription")}
              </p>
            </div>

            <div className="grid gap-3">
              <div className="grid size-12 place-content-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                <HugeiconsIcon icon={Tractor} size={22} strokeWidth={2.2} />
              </div>
              <div className="grid size-12 place-content-center rounded-2xl bg-secondary text-secondary-foreground shadow-lg">
                <HugeiconsIcon icon={Shop} size={22} strokeWidth={2.2} />
              </div>
              <div className="grid size-12 place-content-center rounded-2xl bg-background shadow-lg ring-1 ring-border">
                <HugeiconsIcon icon={UserIcon} size={22} strokeWidth={2.2} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <Button asChild className="h-14 w-full font-black">
            <Link href="/auth/phone">
              {t("getStarted")}
              <HugeiconsIcon
                aria-hidden="true"
                icon={ArrowRight01Icon}
                className="ml-2"
              />
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-14 w-full font-black">
            <Link href="/auth/phone?intent=login">{t("login")}</Link>
          </Button>

          <p className="pt-4 text-center text-xs font-black uppercase text-muted-foreground">
            {t("helpText")}
          </p>
        </div>
      </>
    </MobileContainer>
  );
}
