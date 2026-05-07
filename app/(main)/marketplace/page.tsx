import { getTranslations } from "next-intl/server";

import Marketplace from "@/app/(main)/marketplace/Marketplace";
import MarketplaceFilters from "@/app/(main)/marketplace/MarketplaceFilters";
import MobileContainer from "@/components/shared/MobileContainer";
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
  return <MarketplacePageContent searchParams={searchParams} />;
}

async function MarketplacePageContent({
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
      limit: params.productsLimit,
      offset: 0,
    }),
    getMarketplaceShops({
      search: params.search, 
      limit: params.shopsLimit,
      offset: 0,
    }),
  ]);

  return (
    <MobileContainer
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
