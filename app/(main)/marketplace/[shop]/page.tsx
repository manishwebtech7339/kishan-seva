import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Notification03Icon, Settings02Icon, Store04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dbConnect } from "@/db";
import { getMarketplaceShopById } from "@/lib/marketplace.server";

export default async function MarketplaceShopPage({
  params,
}: {
  params: Promise<{ shop: string }>;
}) {
  const { shop: shopId } = await params;

  await dbConnect();

  const [t, categoryT, shop] = await Promise.all([
    getTranslations("Marketplace"),
    getTranslations("AuthProfile.shop.categories"),
    getMarketplaceShopById(shopId),
  ]);

  if (!shop) {
    notFound();
  }

  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={t("title")}
          leading={<Image src="/logo.webp" alt="Kisan Seva" width={30} height={30} priority />}
          actions={
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled
                aria-label={t("header.notifications")}
              >
                <HugeiconsIcon icon={Notification03Icon} size={18} />
              </Button>
              <Button asChild variant="ghost" size="icon-sm">
                <Link href="/profile" aria-label={t("header.settings")}>
                  <HugeiconsIcon icon={Settings02Icon} size={18} />
                </Link>
              </Button>
            </>
          }
        />
      }
      bottomBar={<MobileBottomNavbar />}
      contentClassName="bg-background pb-5"
    >
      <div className="space-y-4">
        <Button asChild variant="outline" className="w-full">
          <Link href="/marketplace">{t("detail.backToMarketplace")}</Link>
        </Button>

        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="grid size-14 shrink-0 place-content-center rounded-2xl bg-muted text-primary">
                <HugeiconsIcon icon={Store04Icon} size={22} />
              </div>

              <div className="space-y-1">
                <h1 className="text-xl">{shop.name}</h1>
                <p className="text-sm text-muted-foreground">{shop.address}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {shop.categories.map((category) => (
                <Badge key={category} variant="outline">
                  {categoryT(category)}
                </Badge>
              ))}
            </div>

            <p className="text-sm text-muted-foreground">
              {t("detail.shopPlaceholder")}
            </p>
          </CardContent>
        </Card>
      </div>
    </MobileContainer>
  );
}
