import { redirect } from "next/navigation";

import MyShops from "@/app/(main)/my-shops/MyShops";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import type { ShopCategory } from "@/lib/types";

type ShopListRecord = {
  _id: { toString(): string };
  name: string;
  address: string;
  categories?: ShopCategory[];
  image?: string | null;
};

export default async function MyShopsPage() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  await dbConnect();

  const shopRecords = await ShopModel.find({
    ownerId: session.user.id,
  })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean<ShopListRecord[]>();

  const shops = shopRecords.map((shop) => ({
    id: shop._id.toString(),
    name: shop.name,
    address: shop.address,
    categories: shop.categories ?? [],
    image: shop.image ?? null,
  }));

  const userLabel =
    session.user.name?.trim() ||
    session.user.phone?.trim() ||
    session.user.email?.trim() ||
    "User";

  return <MyShops shops={shops} userLabel={userLabel} />;
}
