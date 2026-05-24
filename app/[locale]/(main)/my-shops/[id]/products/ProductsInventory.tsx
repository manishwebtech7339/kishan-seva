"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Edit01FreeIcons,
  Eye,
  FilterAddFreeIcons,
  PlusSignIcon,
  Search01Icon,
  Store04Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileContainer from "@/components/shared/MobileContainer";
import PublicShareButton from "@/components/shared/PublicShareButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatCurrency";
import { isShopCategory } from "@/lib/shopCategories";
import { type ProductDto, type ShopCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

import { getProductStockState } from "./productUtils";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

type InventoryShop = {
  id: string;
  slug: string;
  name: string;
  address: string;
  categories: ShopCategory[];
};

type ProductsInventoryProps = {
  shop: InventoryShop;
  products: ProductDto[];
};

export default function ProductsInventory({
  shop,
  products,
}: ProductsInventoryProps) {
  const t = useTranslations("Products");
  const categoryT = useTranslations("AuthProfile.shop.categories");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = useMemo(() => {
    const values = new Set<string>();

    for (const category of shop.categories) {
      values.add(category);
    }

    for (const product of products) {
      values.add(product.category);
    }

    return ["all", ...values];
  }, [products, shop.categories]);

  const filteredProducts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "all" || product.category === activeCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!searchText) {
        return true;
      }

      const haystack = [
        product.name,
        product.category,
        product.description,
        product.unit,
        ...product.customFields.flatMap((field) => [field.name, field.value]),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(searchText);
    });
  }, [activeCategory, products, search]);

  const lowStockCount = products.filter(
    (product) => getProductStockState(product.stockQuantity) !== "inStock",
  ).length;

  function getCategoryLabel(category: string) {
    if (isShopCategory(category)) {
      return categoryT(category);
    }

    return category;
  }

  function getUnitLabel(unit: ProductDto["unit"]) {
    return t(`units.${unit}`);
  }

  const marketplaceShopHref = `/marketplace/${shop.slug}`;

  return (
    <MobileContainer>
      <div className="flex flex-1 flex-col gap-4">
        <section className="space-y-3 px-1">
          <Badge variant="secondary">{shop.name}</Badge>
          <div className="grid grid-cols-2 gap-3">
            <Button asChild variant="outline" className="w-full">
              <Link href={marketplaceShopHref}>
                <HugeiconsIcon icon={Eye} size={16} />
                {t("inventory.actions.openMarketplace")}
              </Link>
            </Button>
            <PublicShareButton
              title={shop.name}
              text={t("inventory.share.shopText", { shop: shop.name })}
              label={t("inventory.actions.shareShop")}
              url={marketplaceShopHref}
              className="w-full"
            />
          </div>
          {/* <div>
            <h1>{t("inventory.heading")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("inventory.description", { shop: shop.name })}
            </p>
          </div> */}
          {/* <p className="text-sm text-muted-foreground">{shop.address}</p> */}
        </section>

        <div>
          <div className="space-y-4">
            
            <InputGroup>
  <InputGroupInput  value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t("inventory.searchPlaceholder")}
              />
  <InputGroupAddon>
    <HugeiconsIcon icon={Search01Icon} size={24} />
  </InputGroupAddon>
</InputGroup>



            <div className="flex overflow-auto gap-2 px-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  type="button"
                  size="sm"
                  variant={activeCategory === category ? "default" : "outline"}
                  onClick={() => setActiveCategory(category)}
                >
                  {category === "all"
                    ? <span className="flex items-center gap-1"> <HugeiconsIcon icon={FilterAddFreeIcons} size={16} />  {t("inventory.filters.all")} </span>
                    : getCategoryLabel(category)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <section className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent>
              <small className="uppercase font-semibold text-muted-foreground">
                {t("inventory.stats.totalProducts")}
              </small>
              <p className="text-3xl font-black text-primary">{products.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <small className="uppercase font-semibold text-muted-foreground">
                {t("inventory.stats.lowStock")}
              </small>
              <p className="text-3xl font-black text-destructive">
                {lowStockCount}
              </p>
            </CardContent>
          </Card>
        </section>

        {products.length > 0 && (
          <Button asChild className="w-full">
            <Link href={`/my-shops/${shop.id}/products/new`}>
              <HugeiconsIcon icon={PlusSignIcon} size={16} />
              {t("inventory.addProduct")}
            </Link>
          </Button>
        )}

        {products.length === 0 ? (
          <Card>
            <CardContent className="space-y-4 text-center">
              <div className="mx-auto grid size-16 place-content-center rounded-full bg-secondary/35 text-secondary-foreground">
                <HugeiconsIcon icon={Store04Icon} size={24} />
              </div>
              <div className="space-y-2">
                <h2>{t("inventory.empty.title")}</h2>
                <p className="text-sm text-muted-foreground">
                  {t("inventory.empty.description")}
                </p>
              </div>
              <Button asChild className="w-full">
                <Link href={`/my-shops/${shop.id}/products/new`}>
                  {t("inventory.empty.cta")}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : filteredProducts.length === 0 ? (
          <Card>
            <CardContent className="space-y-2 py-6 text-center">
                <div className="mx-auto grid size-16 place-content-center rounded-full bg-secondary/35 text-secondary-foreground">
                <HugeiconsIcon icon={Store04Icon} size={24} />
              </div>
              <h2>{t("inventory.noResults.title")}</h2>
              <p className="text-sm text-muted-foreground">
                {t("inventory.noResults.description")}
              </p>
            </CardContent>
          </Card>
        ) : (
          <section className="space-y-3">
            {filteredProducts.map((product) => {
              const stockState = getProductStockState(product.stockQuantity);
              const previewImageUrl =
                product.imageUrls[0] ?? product.imageUrl ?? "";

              return (
                <Card key={product.id}>
                  <CardContent className="space-y-4">
                    <div className="flex gap-3">
                      <Link
                        href={`/my-shops/${shop.id}/products/${product.id}`}
                        className="shrink-0"
                      >
                        <div className="relative size-20 overflow-hidden rounded-2xl bg-muted">
                          {previewImageUrl ? (
                            <Image
                              src={previewImageUrl}
                              alt={product.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <div className="grid h-full w-full place-content-center bg-secondary/20 text-primary">
                              <HugeiconsIcon icon={Store04Icon} size={24} />
                            </div>
                          )}
                        </div>
                      </Link>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/my-shops/${shop.id}/products/${product.id}`}
                              className="block"
                            >
                              <h2 className="line-clamp-2 text-lg leading-tight">
                                {product.name}
                              </h2>
                            </Link>
                            <p className="text-sm text-muted-foreground">
                              {getCategoryLabel(product.category)}
                            </p>
                          </div>

                          <Badge
                            className={cn(
                              stockState === "inStock" &&
                                "bg-secondary text-secondary-foreground",
                              stockState === "lowStock" &&
                                "bg-destructive/10 text-destructive",
                              stockState === "outOfStock" &&
                                "bg-destructive text-destructive-foreground",
                            )}
                          >
                            {t(`stock.${stockState}`)}
                          </Badge>
                        </div>

                        <div className="flex items-end justify-between gap-3">
                          <div>
                            <p className="text-sm text-muted-foreground">
                              {t("inventory.stockLine", {
                                quantity: product.stockQuantity,
                                unit: getUnitLabel(product.unit),
                              })}
                            </p>
                            <p className="text-2xl font-black text-primary">
                              {formatCurrency({ amount: product.price })}/<span>{getUnitLabel(product.unit)}</span>
                            </p>
                          </div> 
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/my-shops/${shop.id}/products/${product.id}`}>
                          {t("inventory.actions.view")}
                        </Link>
                      </Button>

                      <Button asChild size="sm">
                        <Link
                          href={`/my-shops/${shop.id}/products/${product.id}/edit`}
                        >
                          {t("inventory.actions.edit")}
                          <HugeiconsIcon icon={Edit01FreeIcons} size={16} />
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`${marketplaceShopHref}/${product.slug}`}>
                          <HugeiconsIcon icon={Eye} size={16} />
                          {t("inventory.actions.openMarketplace")}
                        </Link>
                      </Button>
                      <PublicShareButton
                        title={product.name}
                        text={t("inventory.share.productText", {
                          product: product.name,
                          shop: shop.name,
                        })}
                        label={t("inventory.actions.shareProduct")}
                        url={`${marketplaceShopHref}/${product.slug}`}
                        className="w-full"
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </section>
        )}
      </div>
    </MobileContainer>
  );
}
