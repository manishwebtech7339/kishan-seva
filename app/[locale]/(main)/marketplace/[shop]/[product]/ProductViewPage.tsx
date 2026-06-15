"use client";
import Link from "next/link"; 
import { Eye } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import ImageKitIoTag from "@/components/shared/ImageKitIoTag";
import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card"; 
import { formatCurrency } from "@/lib/formatCurrency";
import { MarketplaceProductDetails, MarketplaceProductListItem } from "@/lib/marketplace";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import ProductImage from "@/components/shared/ProductImage";
import MarketplaceContactActions from "../../MarketplaceContactActions";
import PublicShareButton from "@/components/shared/PublicShareButton";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

    function ProductViewPage(
    { product, latestProducts,   }: {
      product: MarketplaceProductDetails;
      latestProducts: MarketplaceProductListItem[];
    }
  ) { 
 
const t =   useTranslations("Marketplace");
const unitT =   useTranslations("Products.units"); 
const locale = useLocale() as AppLocale;
 
 const [primaryImage, setPrimaryImage] = useState(product.images[0]);
   return (
    <MobileContainer
      contentClassName="bg-background pb-5"
    >
      <div className="space-y-6"> 
        {/* Product Images */}
     {/* Product Images */}
{product.images.length > 0 && (
  <div className="space-y-3">
    
    {/* Primary Image */}
    <div className="aspect-video relative rounded-xl overflow-hidden">
      <ImageKitIoTag
        src={primaryImage}
        alt={product.name}
        fill
        className="object-contain"
      />
    </div>

    {/* Thumbnails */}
    <div className="flex items-center gap-2 overflow-auto">
      {[...product.images].map((image, index) => (
        <div
          key={index}
          onClick={() => setPrimaryImage(image)}
          className={`aspect-square relative rounded-lg overflow-hidden cursor-pointer border-2 w-16 min-w-16 max-h-16 ${
            primaryImage === image
              ? "border-primary"
              : "border-transparent"
          }`}
        >
          <ImageKitIoTag
            src={image}
            alt={`${product.name} ${index + 1}`}
            fill
            className="object-cover"
          />
        </div>
      ))}
    </div>
  </div>
)}

        {/* Product Details */}
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-start justify-between">
            <div>


              
                <h1 className="text-2xl font-semibold">{product.name}</h1>
                <p className="text-sm text-muted-foreground">{product.shopName}</p> 
            </div>
                <h2 className="text-primary">{formatCurrency({ amount: product.price })}/{unitT(product.unit)}</h2>

            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{product.category}</Badge> 
              <Badge variant="secondary">Stock: {product.stockQuantity}</Badge>
            </div>

            <MarketplaceContactActions
              phone={product.contactPhone}
              callLabel={t("contact.call")}
              whatsappLabel={t("contact.whatsapp")}
              whatsappMessage={t("contact.productMessage", {
                product: product.name,
                shop: product.shopName,
              })}
            />

            <PublicShareButton
              title={product.name}
              text={t("share.productText", {
                product: product.name,
                shop: product.shopName,
              })}
              label={t("share.productLabel")}
              className="w-full"
            />

            {product.description && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium">{t("detail.description")}</h3>
                <p className="text-sm text-muted-foreground">{product.description}</p>
              </div>
            )}

            {product.customFields.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-medium">{t("detail.additionalDetails")}</h3>
                <div className="grid gap-2">
                  {product.customFields.map((field, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="font-medium">{field.name}:</span>
                      <span className="text-muted-foreground">{field.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Latest Products from Shop */}
        {latestProducts.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t("detail.latestProducts")}</h2>
              <Button asChild variant="ghost" size="sm">
                <Link href={localizePathname(`/marketplace/${product.shopSlug}`, locale)}>
                  {t("detail.viewMore")}
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {latestProducts.map((item) => (
                <Card
                      key={item.id}
                     
                    >
                      <CardContent className="space-y-3">
                        <Link
                          href={localizePathname(
                            `/marketplace/${item.shopSlug}/${item.slug}`,
                            locale,
                          )}
                          className="block"
                        >
                          <ProductImage
                            src={item.image}
                            alt={item.name}
                            className="aspect-square rounded-2xl"
                          />
                        </Link>

                        <div className="space-y-1">
                          <div className="space-y-1">
                            <Link
                              href={localizePathname(
                                `/marketplace/${item.shopSlug}/${item.slug}`,
                                locale,
                              )}
                              className="block"
                            >
                              <h3 className="line-clamp-2 text-sm font-semibold leading-tight">
                                {item.name}
                              </h3>
                            </Link>
                            <p className="line-clamp-1 text-xs text-muted-foreground">
                              {(item.category)}
                            </p>
                          </div>

                          <div className="flex items-end justify-between gap-2">
                            <div>
                              <p className="font-black text-primary">
                                {formatCurrency({ amount: item.price })}/{unitT(item.unit)}
                              </p> 
                            </div>

                            <Button asChild size="icon-xs" variant="outline" className="shrink-0">
                              <Link
                                href={localizePathname(
                                  `/marketplace/${item.shopSlug}/${item.slug}`,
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
          </div>
        )}
      </div>
    </MobileContainer>
  );
}

export default ProductViewPage
