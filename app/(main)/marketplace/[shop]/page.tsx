import { notFound } from "next/navigation";
import { dbConnect } from "@/db";
import {
  getMarketplaceProductsByShopId,
  getMarketplaceShopById,
} from "@/lib/marketplace.server";

import MarketplaceShopView from "./MarketplaceShopView";

export default async function MarketplaceShopPage({
  params,
}: {
  params: Promise<{ shop: string }>;
}) {
  const { shop: shopId } = await params;

  await dbConnect();

  const [shop, products] = await Promise.all([
    getMarketplaceShopById(shopId),
    getMarketplaceProductsByShopId(shopId),
  ]);

  if (!shop) {
    notFound();
  }

  return <MarketplaceShopView shop={shop} products={products} />;
}
