import { Suspense } from "react";
import { redirect } from "next/navigation";

import MyShops from "@/app/[locale]/(main)/my-shops/MyShops";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import { getFormattedAddress } from "@/lib/address";
import type { AddressDetails, ShopCategory } from "@/lib/types";

type ShopListRecord = {
  _id: { toString(): string };
  slug: string;
  name: string;
  addressDetails?: AddressDetails | null;
  address?: string | null;
  categories?: ShopCategory[];
  image?: string | null;
};

export default function MyShopsPage() {
  return (
    <Suspense fallback={null}>
      <MyShopsPageSession />
    </Suspense>
  );
}

async function MyShopsPageSession() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  return <MyShopsPageContent userId={session.user.id} />;
}

async function MyShopsPageContent({ userId }: { userId: string }) {
  await dbConnect();

  const shopRecords = await ShopModel.find({
    ownerId: userId,
  })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean<ShopListRecord[]>();

  const shops = shopRecords.map((shop) => ({
    id: shop._id.toString(),
    slug: shop.slug.trim(),
    name: shop.name,
    address: getFormattedAddress(shop.addressDetails, shop.address),
    categories: shop.categories ?? [],
    image: shop.image ?? null,
  }));

  return <MyShops shops={shops} />;
}
