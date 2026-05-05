 
import { notFound } from "next/navigation"; 
import { dbConnect } from "@/db"; 
import { getLatestProductsByShopId, getMarketplaceProductDetailsById } from "@/lib/marketplace.server";
import ProductViewPage from "./ProductViewPage";

export default async function MarketplaceProductPage({
  params,
}: {
  params: Promise<{ shop: string; product: string }>;
}) {
  const { shop: shopId, product: productId } = await params;

  await dbConnect();

  const [  product, latestProducts] = await Promise.all([ 
    getMarketplaceProductDetailsById(shopId, productId),
    getLatestProductsByShopId(shopId, productId, 6),
  ]);

  if (!product) {
    notFound();
  }
return  <ProductViewPage product={product} latestProducts={latestProducts}   />;
 
}
