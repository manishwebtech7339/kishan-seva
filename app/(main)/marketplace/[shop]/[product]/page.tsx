import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Notification03Icon, Plant01Icon, Settings02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dbConnect } from "@/db";
import { formatCurrency } from "@/lib/formatCurrency";
import { getMarketplaceProductById } from "@/lib/marketplace.server";

export default async function MarketplaceProductPage({
  params,
}: {
  params: Promise<{ shop: string; product: string }>;
}) {
  const { shop: shopId, product: productId } = await params;

  await dbConnect();

  const [t, unitT, product] = await Promise.all([
    getTranslations("Marketplace"),
    getTranslations("Products.units"),
    getMarketplaceProductById(shopId, productId),
  ]);

  if (!product) {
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
          <Link href={`/marketplace/${product.shopId}`}>{t("detail.backToShop")}</Link>
        </Button>

        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="grid size-14 shrink-0 place-content-center rounded-2xl bg-muted text-primary">
                <HugeiconsIcon icon={Plant01Icon} size={22} />
              </div>

              <div className="space-y-1">
                <h1 className="text-xl">{product.name}</h1>
                <p className="text-sm text-muted-foreground">{product.shopName}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge>{formatCurrency({ amount: product.price })}</Badge>
              <Badge variant="outline">{unitT(product.unit)}</Badge>
            </div>

            <p className="text-sm text-muted-foreground">
              {t("detail.productPlaceholder")}
            </p>
          </CardContent>
        </Card>
      </div>
    </MobileContainer>
  );
}
