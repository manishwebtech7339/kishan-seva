import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";

import ProductForm from "@/app/[locale]/(main)/my-shops/[id]/products/ProductForm";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import { getFormattedAddress } from "@/lib/address";
import type { AddressDetails, ShopCategory } from "@/lib/types";

type ShopRecord = {
  _id: { toString(): string };
  name: string;
  addressDetails?: AddressDetails | null;
  address?: string | null;
  categories?: ShopCategory[];
};

type NewProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function NewProductPage({ params }: NewProductPageProps) {
  return (
    <Suspense fallback={null}>
      <NewProductPageContent params={params} />
    </Suspense>
  );
}

async function NewProductPageContent({ params }: NewProductPageProps) {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;

  await dbConnect();

  const shop = await ShopModel.findOne({
    _id: id,
    ownerId: session.user.id,
  }).lean<ShopRecord | null>();

  if (!shop) {
    notFound();
  }

  return (
    <ProductForm
      shop={{
        id: shop._id.toString(),
        name: shop.name,
        address: getFormattedAddress(shop.addressDetails, shop.address),
        categories: shop.categories ?? [],
      }}
    />
  );
}
