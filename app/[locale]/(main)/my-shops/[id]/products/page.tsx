import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import ProductsInventory from "@/app/[locale]/(main)/my-shops/[id]/products/ProductsInventory";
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

type ProductsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function ProductsPage({ params }: ProductsPageProps) {
  return (
    <Suspense fallback={null}>
      <ProductsPageContent params={params} />
    </Suspense>
  );
}

async function ProductsPageContent({ params }: ProductsPageProps) {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;

  await dbConnect();

  const [shop, productRecords] = await Promise.all([
    ShopModel.findOne({
      _id: id,
      ownerId: session.user.id,
    }).lean<ShopRecord | null>(),
    ProductModel.find({
      ownerId: session.user.id,
      shopId: id,
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean<ProductRecord[]>(),
  ]);

  if (!shop) {
    notFound();
  }

  const products: ProductDto[] = productRecords.map((product) => {
    const imageUrls =
      product.images?.filter((value): value is string => Boolean(value?.trim())) ??
      [];
    const normalizedImageUrls =
      imageUrls.length > 0
        ? imageUrls
        : product.image?.trim()
          ? [product.image.trim()]
          : [];

    return {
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
    };
  });

  return (
    <ProductsInventory
      shop={{
        id: shop._id.toString(),
        slug: shop.slug.trim(),
        name: shop.name,
        address: getFormattedAddress(shop.addressDetails, shop.address),
        categories: shop.categories ?? [],
      }}
      products={products}
    />
  );
}
