import { notFound } from "next/navigation";
import { dbConnect } from "@/db";
import {
  getMarketplaceProductsByShopSlug,
  getMarketplaceShopBySlug,
} from "@/lib/marketplace.server";

import MarketplaceShopView from "./MarketplaceShopView";

export default async function MarketplaceShopPage({
  params,
}: {
  params: Promise<{ shop: string }>;
}) {
  const { shop: shopSlug } = await params;

  await dbConnect();

  const [shop, products] = await Promise.all([
    getMarketplaceShopBySlug(shopSlug),
    getMarketplaceProductsByShopSlug(shopSlug),
  ]);

  if (!shop) {
    notFound();
  }

  return <MarketplaceShopView shop={shop} products={products} />;
}
