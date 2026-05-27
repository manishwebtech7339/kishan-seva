import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import ProductDetails from "@/app/[locale]/(main)/my-shops/[id]/products/ProductDetails";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ProductModel, ShopModel } from "@/db/schemas";
import { getFormattedAddress } from "@/lib/address";
import type { AddressDetails, ProductDto, ShopCategory } from "@/lib/types";

type ShopRecord = {
  _id: { toString(): string };
  slug: string;
  name: string;
  addressDetails?: AddressDetails | null;
  address?: string | null;
  categories?: ShopCategory[];
};

type ProductRecord = {
  _id: { toString(): string };
  shopId: string;
  slug: string;
  name: string;
  images?: string[] | null;
  image?: string | null;
  category: string;
  price: number;
  unit: ProductDto["unit"];
  stockQuantity: number;
  description?: string | null;
  customFields?: ProductDto["customFields"];
  createdAt?: Date;
  updatedAt?: Date;
};

type ProductDetailsPageProps = {
  params: Promise<{
    id: string;
    productId: string;
  }>;
};

export default function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductDetailsPageContent params={params} />
    </Suspense>
  );
}

async function ProductDetailsPageContent({ params }: ProductDetailsPageProps) {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const { id, productId } = await params;

  await dbConnect();

  const [shop, product] = await Promise.all([
    ShopModel.findOne({
      _id: id,
      ownerId: session.user.id,
    }).lean<ShopRecord | null>(),
    ProductModel.findOne({
      _id: productId,
      ownerId: session.user.id,
      shopId: id,
    }).lean<ProductRecord | null>(),
  ]);

  if (!shop || !product) {
    notFound();
  }

  const imageUrls =
    product.images?.filter((value): value is string => Boolean(value?.trim())) ??
    [];
  const normalizedImageUrls =
    imageUrls.length > 0
      ? imageUrls
      : product.image?.trim()
        ? [product.image.trim()]
        : [];

  return (
    <ProductDetails
      shop={{
        id: shop._id.toString(),
        slug: shop.slug.trim(),
        name: shop.name,
        address: getFormattedAddress(shop.addressDetails, shop.address),
        categories: shop.categories ?? [],
      }}
      product={{
        id: product._id.toString(),
        slug: product.slug.trim(),
        shopId: product.shopId,
        name: product.name,
        imageUrl: normalizedImageUrls[0] ?? "",
        imageUrls: normalizedImageUrls,
        category: product.category,
        price: product.price,
        unit: product.unit,
        stockQuantity: product.stockQuantity,
        description: product.description ?? "",
        customFields: product.customFields ?? [],
        createdAt: product.createdAt?.toISOString() ?? "",
        updatedAt: product.updatedAt?.toISOString() ?? "",
      }}
    />
  );
}
