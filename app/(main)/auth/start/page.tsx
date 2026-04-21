import { HugeiconsIcon } from "@hugeicons/react";
import { Shop, Tractor } from "@hugeicons/core-free-icons";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Item, ItemContent } from "@/components/ui/item";
import { getAuth } from "@/lib/auth";

export default async function AuthStartPage() {
  let session = null;

  try {
    const auth = await getAuth();
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    session = null;
  }
  const t = await getTranslations("AuthStart");

  if (session?.user) {
    redirect("/home");
  }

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
          <p className="text-muted-foreground sr-only">{t("description")}</p>
        </div>

        <div className="relative mt-8 space-y-4">
          <Item
            variant="default"
            className="bg-primary/20 text-primary text-center p-6"
            asChild
          >
            <Link href="/auth/farmer">
              <ItemContent>
                <small className="text-current uppercase">
                  {t("farmerType")}
                </small>
                <h2>{t("farmerTitle")}</h2>
                <p>{t("farmerDescription")}</p>
                <div className="bg-primary/10 text-primary rounded-full size-16 grid place-content-center mx-auto mt-4">
                  <HugeiconsIcon
                    aria-hidden="true"
                    icon={Tractor}
                    size={30}
                    strokeWidth={2.25}
                  />
                </div>
              </ItemContent>
            </Link>
          </Item>
          <Item
            variant="default"
            className="bg-secondary text-secondary-foreground text-center p-6"
            asChild
          >
            <Link href="/auth/shop">
              <ItemContent>
                <small className="text-current uppercase">
                  {t("shopType")}
                </small>
                <h2>{t("shopTitle")}</h2>
                <p>{t("shopDescription")}</p>
                <div className="bg-white/40 text-secondary-foreground rounded-full size-16 grid place-content-center mx-auto mt-4">
                  <HugeiconsIcon
                    aria-hidden="true"
                    icon={Shop}
                    size={30}
                    strokeWidth={2.25}
                  />
                </div>
              </ItemContent>
            </Link>
          </Item>
        </div>

        <div className="mt-4 space-y-3">
          <p className="pt-4 text-center text-xs font-black uppercase text-muted-foreground">
            {t("helpText")}
          </p>
        </div>
      </>
    </MobileContainer>
  );
}
