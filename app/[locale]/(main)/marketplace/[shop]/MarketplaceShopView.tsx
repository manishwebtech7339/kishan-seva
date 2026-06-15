"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { 
  Location,
  Location01Icon,
  Plant01Icon,
  Search01Icon,
  Store04Icon,
  Eye,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { formatCurrency } from "@/lib/formatCurrency";
import { isShopCategory } from "@/lib/shopCategories";
import type {
  MarketplaceProductListItem,
  MarketplaceShopListItem,
} from "@/lib/marketplace";
import { type ProductUnit } from "@/lib/types";
import ImageKitIoTag from "@/components/shared/ImageKitIoTag";
import ProductImage from "@/components/shared/ProductImage";
import MarketplaceContactActions from "../MarketplaceContactActions";
import PublicShareButton from "@/components/shared/PublicShareButton";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

type MarketplaceShopViewProps = {
  shop: MarketplaceShopListItem;
  products: MarketplaceProductListItem[];
};



export default function MarketplaceShopView({
  shop,
  products,
}: MarketplaceShopViewProps) {
  const t = useTranslations("Marketplace");
  const unitT = useTranslations("Products.units");
  const categoryT = useTranslations("AuthProfile.shop.categories");
  const locale = useLocale() as AppLocale;
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(5);

  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) {
      return products;
    }

    return products.filter((product) =>
      [product.name, product.category, product.shopName, product.shopAddress]
        .join(" ")
        .toLowerCase()
        .includes(searchText),
    );
  }, [products, search]);

  const hasActiveSearch = search.trim().length > 0;
  const displayedProducts = hasActiveSearch
    ? filteredProducts
    : filteredProducts.slice(0, visibleCount);
  const featuredProduct = displayedProducts[0] ?? null;
  const secondaryProducts = displayedProducts.slice(1);
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    shop.address,
  )}`;

  function getCategoryLabel(category: string) {
    if (isShopCategory(category)) {
      return categoryT(category);
    }

    return category;
  }

  function getUnitLabel(unit: ProductUnit) {
    return unitT(unit);
  }

  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-background pb-6 pt-3"
    >
      <div className="flex flex-1 flex-col gap-4">
        <section className="relative">
          <div className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-card shadow-md">
            <div className="relative aspect-[1.22/1]">
              {shop.image ? (
                <ImageKitIoTag
                  src={shop.image}
                  alt={shop.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-secondary/30 to-background">
                  <div className="absolute inset-x-6 bottom-5 top-6 rounded-[1.75rem] border border-border/60 bg-background/80 shadow-sm backdrop-blur-sm">
                    <div className="absolute inset-x-5 top-0 h-4 rounded-b-2xl bg-primary/20" />
                    <div className="absolute inset-x-0 top-0 flex justify-center">
                      <div className="mt-3 h-5 w-28 rounded-t-2xl bg-primary/70" />
                    </div>
                    <div className="absolute inset-x-8 bottom-6 top-12 rounded-[1.25rem] border border-border/50 bg-primary/10" />
                    <div className="absolute left-10 right-10 top-16 h-2 rounded-full bg-primary/10" />
                    <div className="absolute bottom-8 left-10 grid size-14 place-content-center rounded-[1.25rem] bg-background text-primary shadow-sm">
                      <HugeiconsIcon icon={Store04Icon} size={28} />
                    </div>
                    <div className="absolute bottom-8 right-10 h-16 w-16 rounded-[1.25rem] bg-background/85 shadow-sm" />
                  </div>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-foreground/55 via-transparent to-background/10" />

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
                <Badge className="bg-secondary text-secondary-foreground">
                  {t("detail.marketplaceBadge")}
                </Badge>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="border-background/70 bg-background/85">
                    {t("detail.productCount", { count: products.length })}
                  </Badge>
                  <PublicShareButton
                    title={shop.name}
                    text={t("share.shopText", { shop: shop.name })}
                    label={t("share.shopLabel")}
                    iconOnly
                    className="border-background/70 bg-background/85 text-foreground hover:bg-background"
                  />
                </div>
              </div>

              <div className="absolute inset-x-4 bottom-4 space-y-1 text-background">
                <h1 className="text-2xl font-semibold leading-tight text-white">{shop.name}</h1>
                <p className="line-clamp-1 text-sm text-white/85">{shop.address}</p>
              </div>
            </div>
          </div>

          <Card className="-mt-10 relative z-10  rounded-[1.75rem] border border-border/70 bg-background/98 shadow">
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="grid size-10 shrink-0 place-content-center rounded-full bg-primary/10 text-primary">
                    <HugeiconsIcon icon={Location01Icon} size={18} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      {t("detail.locationLabel")}
                    </p>
                    <p className="text-sm font-medium text-foreground">{shop.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="grid size-10 shrink-0 place-content-center rounded-full bg-secondary/35 text-secondary-foreground">
                    <HugeiconsIcon icon={Plant01Icon} size={18} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                      {t("detail.specializationLabel")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {shop.categories.map((category) => (
                        <Badge
                          key={category}
                          variant="outline"
                          className="h-5 rounded-full px-2 text-[10px] font-semibold"
                        >
                          {getCategoryLabel(category)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button asChild variant="secondary" className="w-full">
                  <Link href="#shop-catalog">
                    <HugeiconsIcon icon={Store04Icon} size={18} />
                    {t("detail.actions.viewProducts")}
                  </Link>
                </Button>
                <Button asChild className="w-full">
                  <Link href={mapsHref} target="_blank" rel="noreferrer">
                    <HugeiconsIcon icon={Location} size={18} />
                    {t("detail.actions.directions")}
                  </Link>
                </Button>
              </div>

              <MarketplaceContactActions
                phone={shop.contactPhone}
                callLabel={t("contact.call")}
                whatsappLabel={t("contact.whatsapp")}
                whatsappMessage={t("contact.shopMessage", { shop: shop.name })}
              />
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <InputGroup className="h-11 rounded-[1.4rem] border border-border/70 bg-background shadow-sm">
            <InputGroupAddon className="ps-4">
              <HugeiconsIcon icon={Search01Icon} size={18} />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("detail.searchProductsPlaceholder")}
              aria-label={t("detail.searchProductsPlaceholder")}
              className="text-sm"
            />
          </InputGroup>

          <div id="shop-catalog" className="flex items-center justify-between gap-3 px-1">
            <div>
              <h2 className="text-base font-semibold">{t("detail.catalogTitle")}</h2>
              <p className="text-xs text-muted-foreground">
                {t("detail.catalogDescription", { count: filteredProducts.length })}
              </p>
            </div>

            {hasActiveSearch ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto px-0 text-primary"
                onClick={() => setSearch("")}
              >
                {t("detail.clearSearch")}
              </Button>
            ) : visibleCount < filteredProducts.length ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto px-0 text-primary"
                onClick={() => setVisibleCount(filteredProducts.length)}
              >
                {t("detail.viewAll")}
              </Button>
            ) : null}
          </div>

          {products.length === 0 ? (
            <Card>
              <CardContent>
                <div className="mx-auto grid size-14 place-content-center rounded-full bg-secondary/35 text-secondary-foreground">
                  <HugeiconsIcon icon={Store04Icon} size={22} />
                </div>
                <div className="space-y-1">
                  <h3>{t("detail.emptyProductsTitle")}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t("detail.emptyProductsDescription")}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : displayedProducts.length === 0 ? (
            <Card >
              <CardContent >
                <div className="mx-auto grid size-14 place-content-center rounded-full bg-muted text-muted-foreground">
                  <HugeiconsIcon icon={Search01Icon} size={22} />
                </div>
                <div className="space-y-1">
                  <h3>{t("detail.noProductsTitle")}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t("detail.noProductsDescription")}
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {featuredProduct ? (
                <Card >
                  <CardContent className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
                    <Link
                      href={localizePathname(
                        `/marketplace/${featuredProduct.shopSlug}/${featuredProduct.slug}`,
                        locale,
                      )}
                      className="block"
                    >
                      <ProductImage
                        src={featuredProduct.image}
                        alt={featuredProduct.name}
                        className="h-24 rounded-[1.25rem]"
                      />
                    </Link>

                    <div >
                      <div>
                        
                          <Link
                            href={localizePathname(
                              `/marketplace/${featuredProduct.shopSlug}/${featuredProduct.slug}`,
                              locale,
                            )}
                            className="block"
                          >
                            <h3 className="line-clamp-2   leading-tight">
                              {featuredProduct.name}
                            </h3>
                          </Link>
                          <p className="line-clamp-1 text-sm text-muted-foreground">
                            {getCategoryLabel(featuredProduct.category)}
                          </p>
                          <p className="line-clamp-1 text-sm text-muted-foreground">
                            {featuredProduct.description}
                          </p>
                         
                       
                      </div>

<div className="flex justify-between items-center gap-2">
 <p className="text-base font-black text-primary">
                          {formatCurrency({ amount: featuredProduct.price })}/{getUnitLabel(featuredProduct.unit)}
                        </p>
                      <Button asChild size="icon-sm" className="mt-auto shrink-0">
                        <Link
                          href={localizePathname(
                            `/marketplace/${featuredProduct.shopSlug}/${featuredProduct.slug}`,
                            locale,
                          )}
                          aria-label={t("detail.actions.openProduct")}
                        >
                          <HugeiconsIcon icon={Eye} size={16} />
                        </Link>
                      </Button>
                          </div>
                    </div>
                  </CardContent>
                </Card>
              ) : null}

              {secondaryProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {secondaryProducts.map((product) => (
                    <Card
                      key={product.id}
                     
                    >
                      <CardContent className="space-y-3">
                        <Link
                          href={localizePathname(
                            `/marketplace/${product.shopSlug}/${product.slug}`,
                            locale,
                          )}
                          className="block"
                        >
                          <ProductImage
                            src={product.image}
                            alt={product.name}
                            className="aspect-square rounded-2xl"
                          />
                        </Link>

                        <div className="space-y-1">
                          <div className="space-y-1">
                            <Link
                              href={localizePathname(
                                `/marketplace/${product.shopSlug}/${product.slug}`,
                                locale,
                              )}
                              className="block"
                            >
                              <h3 className="line-clamp-2 text-sm font-semibold leading-tight">
                                {product.name}
                              </h3>
                            </Link>
                            <p className="line-clamp-1 text-xs text-muted-foreground">
                              {getCategoryLabel(product.category)}
                            </p>
                          </div>

                          <div className="flex items-end justify-between gap-2">
                            <div>
                              <p className="font-black text-primary">
                                {formatCurrency({ amount: product.price })}/{getUnitLabel(product.unit)}
                              </p> 
                            </div>

                            <Button asChild size="icon-xs" variant="outline" className="shrink-0">
                              <Link
                                href={localizePathname(
                                  `/marketplace/${product.shopSlug}/${product.slug}`,
                                  locale,
                                )}
                                aria-label={t("detail.actions.openProduct")}
                              >
                                <HugeiconsIcon icon={Eye} size={14} />
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </MobileContainer>
  );
}
