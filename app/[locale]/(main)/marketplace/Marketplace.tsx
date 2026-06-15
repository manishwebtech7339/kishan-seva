import Link from "next/link";
import { getLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import { Location01Icon, Plant01Icon, Store04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatCurrency } from "@/lib/formatCurrency";
import { getShopCategoryLabelMap } from "@/lib/shopCategories";
import {
  createMarketplaceQueryString,
  marketplacePageSize,
  type MarketplacePageResult,
  type MarketplacePageSearchParams,
  type MarketplaceProductListItem,
  type MarketplaceShopListItem,
  type MarketplaceTab,
} from "@/lib/marketplace";
import type { ShopCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

type MarketplaceProps = {
  activeTab: MarketplaceTab;
  params: MarketplacePageSearchParams;
  products: MarketplacePageResult<MarketplaceProductListItem>;
  shops: MarketplacePageResult<MarketplaceShopListItem>;
};

function ProductCard({
  item,
  locale,
  unitLabel,
  distanceLabel,
}: {
  item: MarketplaceProductListItem;
  locale: AppLocale;
  unitLabel: string;
  distanceLabel: string | null;
}) {
  return (
    <Link
      href={localizePathname(`/marketplace/${item.shopSlug}/${item.slug}`, locale)}
      className="block"
    >
      <Card size="sm" className="transition-colors hover:bg-muted/40">
        <CardContent className="flex items-start gap-3">
          <div
            className="size-16 shrink-0 rounded-2xl bg-muted bg-cover bg-center"
            style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
          >
            {!item.image ? (
              <div className="grid size-full place-content-center text-muted-foreground">
                <HugeiconsIcon icon={Plant01Icon} size={20} />
              </div>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-base">{item.name}</h3>
                <p className="truncate text-sm text-muted-foreground">{item.shopName}</p>
              </div>

              <p className="shrink-0 text-sm font-semibold text-primary">
                {formatCurrency({ amount: item.price })}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary">{item.category}</Badge>
              <Badge variant="outline">{unitLabel}</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span>
                {item.stockQuantity} {unitLabel} available
              </span>
              {distanceLabel ? (
                <span className="inline-flex items-center gap-1">
                  <HugeiconsIcon icon={Location01Icon} size={12} />
                  {distanceLabel}
                </span>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function ShopCard({
  item,
  locale,
  categoryLabels,
  distanceLabel,
}: {
  item: MarketplaceShopListItem;
  locale: AppLocale;
  categoryLabels: Record<ShopCategory, string>;
  distanceLabel: string | null;
}) {
  return (
    <Link
      href={localizePathname(`/marketplace/${item.slug}`, locale)}
      className="block"
    >
      <Card size="sm" className="transition-colors hover:bg-muted/40">
        <CardContent className="flex items-start gap-3">
          <div
            className="size-16 shrink-0 rounded-2xl bg-muted bg-cover bg-center"
            style={item.image ? { backgroundImage: `url(${item.image})` } : undefined}
          >
            {!item.image ? (
              <div className="grid size-full place-content-center text-muted-foreground">
                <HugeiconsIcon icon={Store04Icon} size={20} />
              </div>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div className="space-y-1">
              <h3 className="truncate text-base">{item.name}</h3>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <HugeiconsIcon icon={Location01Icon} size={14} className="mt-0.5 shrink-0" />
                <p className="line-clamp-2">{item.address}</p>
              </div>
              {distanceLabel ? (
                <p className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                  <HugeiconsIcon icon={Location01Icon} size={12} />
                  {distanceLabel}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {item.categories.slice(0, 3).map((category) => (
                <Badge
                  key={category}
                  variant="outline"
                  className="h-5 rounded-full px-2 text-[10px] font-semibold"
                >
                  {categoryLabels[category] ?? category}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default async function Marketplace({
  activeTab,
  params,
  products,
  shops,
}: MarketplaceProps) {
  const [locale, t, productUnitT, shopCategoryT] = await Promise.all([
    getLocale(),
    getTranslations("Marketplace"),
    getTranslations("Products.units"),
    getTranslations("AuthProfile.shop.categories"),
  ]);
  const appLocale = locale as AppLocale;
  const categoryLabels = getShopCategoryLabelMap(shopCategoryT);
  const formatDistance = (distanceKm: number | null) =>
    distanceKm === null
      ? null
      : t("distanceAway", { distance: distanceKm.toFixed(1) });

  const currentState = activeTab === "products" ? products : shops;
  const tabHref = (tab: MarketplaceTab) => {
    const queryString = createMarketplaceQueryString(params, { tab });
    return `${localizePathname("/marketplace", appLocale)}${queryString ? `?${queryString}` : ""}`;
  };
  const loadMoreHref =
    activeTab === "products"
      ? `${localizePathname("/marketplace", appLocale)}?${createMarketplaceQueryString(params, {
          tab: "products",
          productsLimit: params.productsLimit + marketplacePageSize,
        })}`
      : `${localizePathname("/marketplace", appLocale)}?${createMarketplaceQueryString(params, {
          tab: "shops",
          shopsLimit: params.shopsLimit + marketplacePageSize,
        })}`;

  return (
    <section className="flex flex-1 flex-col gap-4">
      <div className="grid w-full grid-cols-2 rounded-full bg-muted p-1">
        {(["shops", "products"] as const).map((tab) => (
          <Link
            key={tab}
            href={tabHref(tab)}
            className={cn(
              "flex h-7 items-center justify-center rounded-full text-sm font-medium transition-colors",
              activeTab === tab
                ? "bg-background text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab === "shops" ? t("tabs.shops") : t("tabs.products")}
          </Link>
        ))}
      </div>

      {currentState.items.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon icon={activeTab === "products" ? Plant01Icon : Store04Icon} />
            </EmptyMedia>
            <EmptyTitle>
              {activeTab === "products"
                ? t("states.emptyProductsTitle")
                : t("states.emptyShopsTitle")}
            </EmptyTitle>
            <EmptyDescription>
              {activeTab === "products"
                ? t("states.emptyProductsDescription")
                : t("states.emptyShopsDescription")}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="space-y-3">
          {activeTab === "products"
            ? products.items.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  locale={appLocale}
                  unitLabel={productUnitT(item.unit)}
                  distanceLabel={formatDistance(item.distanceKm)}
                />
              ))
            : shops.items.map((item) => (
                <ShopCard
                  key={item.id}
                  item={item}
                  locale={appLocale}
                  categoryLabels={categoryLabels}
                  distanceLabel={formatDistance(item.distanceKm)}
                />
              ))}
        </div>
      )}

      {currentState.hasMore ? (
        <Button asChild variant="outline" className="w-full">
          <Link href={loadMoreHref}>{t("states.loadMore")}</Link>
        </Button>
      ) : null}
    </section>
  );
}
