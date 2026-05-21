 
import { notFound } from "next/navigation"; 
import { dbConnect } from "@/db"; 
import {
  getLatestProductsByShopSlug,
  getMarketplaceProductDetailsBySlug,
} from "@/lib/marketplace.server";
import ProductViewPage from "./ProductViewPage";

export default async function MarketplaceProductPage({
  params,
}: {
  params: Promise<{ shop: string; product: string }>;
}) {
  const { shop: shopSlug, product: productSlug } = await params;

  await dbConnect();

  const [product, latestProducts] = await Promise.all([
    getMarketplaceProductDetailsBySlug(shopSlug, productSlug),
    getLatestProductsByShopSlug(shopSlug, productSlug, 6),
  ]);

  if (!product) {
    notFound();
  }
  return <ProductViewPage product={product} latestProducts={latestProducts} />;
 
}
