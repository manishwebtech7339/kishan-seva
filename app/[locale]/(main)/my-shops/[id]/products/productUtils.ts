import { productLowStockThreshold } from "@/lib/types";

export type ProductStockState = "inStock" | "lowStock" | "outOfStock";

export function getProductStockState(stockQuantity: number): ProductStockState {
  if (!Number.isFinite(stockQuantity) || stockQuantity <= 0) {
    return "outOfStock";
  }

  if (stockQuantity <= productLowStockThreshold) {
    return "lowStock";
  }

  return "inStock";
}
