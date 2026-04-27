"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { format } from "date-fns";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar03Icon,
  Location01Icon,
  Plant01Icon,
  Store04Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatCurrency";
import {
  shopCategoryValues,
  type ProductDto,
  type ShopCategory,
} from "@/lib/types";
import { cn } from "@/lib/utils";

import DeleteProductButton from "./DeleteProductButton";
import { getProductStockState } from "./productUtils";

type DetailShop = {
  id: string;
  name: string;
  address: string;
  categories: ShopCategory[];
};

type ProductDetailsProps = {
  shop: DetailShop;
  product: ProductDto;
};

export default function ProductDetails({
  shop,
  product,
}: ProductDetailsProps) {
  const t = useTranslations("Products");
  const categoryT = useTranslations("AuthProfile.shop.categories");
  const imageUrls =
    product.imageUrls.length > 0
      ? product.imageUrls
      : product.imageUrl
        ? [product.imageUrl]
        : [];
  const [activeImageUrl, setActiveImageUrl] = useState(imageUrls[0] ?? "");

  const stockState = getProductStockState(product.stockQuantity);
  const customFields = product.customFields.filter(
    (field) => field.name.trim() && field.value.trim(),
  );
  const formattedUpdatedAt = product.updatedAt
    ? format(new Date(product.updatedAt), "dd MMM yyyy")
    : t("detail.notAvailable");
  const shopCategoriesLabel =
    shop.categories.length > 0
      ? shop.categories.map((category) => getCategoryLabel(category)).join(" • ")
      : t("detail.notAvailable");

  function getCategoryLabel(category: string) {
    if (shopCategoryValues.includes(category as ShopCategory)) {
      return categoryT(category as ShopCategory);
    }

    return category;
  }

  function getUnitLabel(unit: ProductDto["unit"]) {
    return t(`units.${unit}`);
  }

  const highlightItems: Array<{ label: string; value: string }> = [];

  function pushHighlight(label: string, value: string) {
    if (!value.trim()) {
      return;
    }

    if (highlightItems.some((item) => item.label === label && item.value === value)) {
      return;
    }

    highlightItems.push({ label, value });
  }

  pushHighlight(
    t("detail.stats.stock"),
    `${product.stockQuantity} ${getUnitLabel(product.unit)}`,
  );
  pushHighlight(t("detail.labels.category"), getCategoryLabel(product.category));

  const featuredCustomFields = customFields.slice(0, 2);
  featuredCustomFields.forEach((field) => {
    pushHighlight(field.name, field.value);
  });

  pushHighlight(t("detail.stats.unit"), getUnitLabel(product.unit));
  pushHighlight(t("detail.labels.updated"), formattedUpdatedAt);

  const specRows = [
    {
      label: t("detail.labels.shop"),
      value: shop.name,
    },
    {
      label: t("detail.labels.address"),
      value: shop.address,
    },
    {
      label: t("detail.labels.shopTypes"),
      value: shopCategoriesLabel,
    },
    {
      label: t("detail.labels.updated"),
      value: formattedUpdatedAt,
    },
    ...customFields.slice(featuredCustomFields.length).map((field) => ({
      label: field.name,
      value: field.value,
    })),
  ];

  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={t("detail.title")}
          leading={
            <Button asChild variant="ghost" size="icon-sm">
              <Link
                href={`/my-shops/${shop.id}/products`}
                aria-label={t("detail.back")}
              >
                <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
              </Link>
            </Button>
          }
          actions={
            <Button asChild size="xs">
              <Link href={`/my-shops/${shop.id}/products/${product.id}/edit`}>
                {t("detail.actions.edit")}
              </Link>
            </Button>
          }
        />
      }
      bottomBar={<MobileBottomNavbar />}
      
    >
      <div className="flex flex-1 flex-col gap-6">
        <section className="space-y-3">
          <div className="relative overflow-hidden rounded-4xl bg-card shadow-lg ring-1 ring-foreground/5">
            <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-4">
              <Badge className="bg-background/90 text-foreground backdrop-blur">
                {t("detail.heroEyebrow")}
              </Badge>

              <Badge
                className={cn(
                  "backdrop-blur",
                  stockState === "inStock" &&
                    "bg-secondary/90 text-secondary-foreground",
                  stockState === "lowStock" &&
                    "bg-background/90 text-destructive",
                  stockState === "outOfStock" &&
                    "bg-destructive/90 text-destructive-foreground",
                )}
              >
                {t(`stock.${stockState}`)} ({product.stockQuantity})
              </Badge>
            </div>

            <div className="relative aspect-[4/3] bg-muted">
              {activeImageUrl ? (
                <Image
                  src={activeImageUrl}
                  alt={product.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full w-full place-content-center gap-2 bg-secondary/20 text-center text-primary">
                  <HugeiconsIcon icon={Store04Icon} size={34} className="mx-auto" />
                  <p className="px-6 text-sm font-medium">
                    {t("detail.heroFallback")}
                  </p>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-foreground/30 to-transparent" />
            </div>
          </div>

          {imageUrls.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto px-1 pb-1">
              {imageUrls.map((imageUrl, index) => (
                <button
                  key={`${imageUrl}-${index}`}
                  type="button"
                  onClick={() => setActiveImageUrl(imageUrl)}
                  className={cn(
                    "relative size-16 shrink-0 overflow-hidden rounded-2xl border bg-background shadow-sm transition-transform active:scale-[0.98]",
                    activeImageUrl === imageUrl
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border",
                  )}
                  aria-label={t("detail.previewImage")}
                >
                  <Image
                    src={imageUrl}
                    alt={product.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}

          <Card>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                 
                    <Badge variant="secondary" className="h-6 px-3">
                      {getCategoryLabel(product.category)}
                    </Badge>
                    <h1 className="text-[1.7rem] leading-tight">{product.name}</h1>
                 
                

                  <p className="text-4xl font-black text-primary">
                    {formatCurrency({ amount: product.price })}<span className="text-muted-foreground text-base font-medium capitalize">/ {getUnitLabel(product.unit)}</span>
                  </p>
                  
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1 text-primary">
            <HugeiconsIcon icon={Plant01Icon} size={18} />
            <h2 className="text-lg">{t("detail.highlightsTitle")}</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {highlightItems.slice(0, 4).map((item) => (
              <Card
                key={`${item.label}-${item.value}`}
                
              >
                <CardContent>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="text-sm font-semibold leading-snug text-foreground">
                    {item.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {product.description ? (
          <section>
            <Card >
              <CardContent >
                <h2 className="text-base">{t("detail.descriptionTitle")}</h2>
                <p className="text-sm leading-6 text-muted-foreground">
                  {product.description}
                </p>
              </CardContent>
            </Card>
          </section>
        ) : null}

        <section>
          <Card className="border border-border/70 bg-card/95 shadow-sm">
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-primary">
                <HugeiconsIcon icon={Calendar03Icon} size={18} />
                <h2 className="text-base">{t("detail.specsTitle")}</h2>
              </div>

              <div className="space-y-1">
                {specRows.map((row, index) => (
                  <div
                    key={`${row.label}-${index}`}
                    className="flex items-start justify-between gap-4 rounded-3xl px-3 py-3 odd:bg-muted/50"
                  >
                    <p className="text-sm text-muted-foreground">{row.label}</p>
                    <p className="max-w-[58%] text-right font-medium text-foreground">
                      {row.value}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
           <div className="space-y-3">
                <Button asChild className="w-full">
                  <Link href={`/my-shops/${shop.id}/products/${product.id}/edit`}>
                    {t("detail.actions.edit")}
                    <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                  </Link>
                </Button>

                <DeleteProductButton shopId={shop.id} productId={product.id} />

                <Button asChild variant="outline" className="w-full">
                  <Link href={`/my-shops/${shop.id}/products`}>
                    {t("detail.actions.backToInventory")}
                  </Link>
                </Button>
              </div>
        </section>
      </div>
    </MobileContainer>
  );
}
