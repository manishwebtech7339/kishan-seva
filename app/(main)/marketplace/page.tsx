import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Notification03Icon, Settings02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import Marketplace from "@/app/(main)/marketplace/Marketplace";
import MarketplaceFilters from "@/app/(main)/marketplace/MarketplaceFilters";
import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Button } from "@/components/ui/button";
import { dbConnect } from "@/db";
import {
  getMarketplaceProducts,
  getMarketplaceShops,
} from "@/lib/marketplace.server";
import {
  parseMarketplacePageSearchParams,
} from "@/lib/marketplace";

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseMarketplacePageSearchParams(await searchParams);
  const t = await getTranslations("Marketplace");

  await dbConnect();

  const [products, shops] = await Promise.all([
    getMarketplaceProducts({
      search: params.search,
      location: params.location,
      limit: params.productsLimit,
      offset: 0,
    }),
    getMarketplaceShops({
      search: params.search,
      location: params.location,
      limit: params.shopsLimit,
      offset: 0,
    }),
  ]);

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
      <div className="flex flex-1 flex-col gap-5">
        <section className="space-y-4">
          <div className="space-y-1 px-1 sr-only">
            <h1>{t("title")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>

          <MarketplaceFilters
            search={params.search}
            location={params.location}
            activeTab={params.tab}
          />
        </section>

        <Marketplace
          activeTab={params.tab}
          params={params}
          products={products}
          shops={shops}
        />
      </div>
    </MobileContainer>
  );
}
