import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ProductModel } from "@/db/schemas";
import { revalidateProductMarketplaceCache } from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  createProductSchema,
  type ProductFormValues,
} from "@/lib/formSchemas";
import { generateUniqueProductSlug } from "@/lib/slugs";
import type { ProductDto, ProductResponseData } from "@/lib/types";

const productServerMessages: Record<string, string> = {
  required: "This field is required.",
  minName: "Enter at least 2 characters.",
  minCategory: "Enter at least 2 characters.",
  invalidAmount: "Enter an amount greater than zero.",
  requiredUnit: "Choose a unit.",
  invalidStockQuantity: "Enter a valid stock quantity.",
  maxProductImages: "Upload up to 5 product images.",
  maxDescription: "Description is too long.",
  maxCustomFieldName: "Field name is too long.",
  maxCustomFieldValue: "Field value is too long.",
};

const productSchema = createProductSchema(
  (key) => productServerMessages[key] ?? key,
);

function mapProduct(product: {
  _id?: unknown;
  shopId?: string | null;
  name?: string | null;
  images?: string[] | null;
  image?: string | null;
  category?: string | null;
  price?: number | null;
  unit?: ProductDto["unit"] | null;
  stockQuantity?: number | null;
  description?: string | null;
  customFields?: ProductDto["customFields"] | null;
  createdAt?: Date | string | null;
  updatedAt?: Date | string | null;
  slug: string;
}): ProductDto {
  const imageUrls =
    product?.images?.filter((value): value is string => Boolean(value?.trim())) ??
    [];
  const normalizedImageUrls =
    imageUrls.length > 0
      ? imageUrls
      : product?.image?.trim()
        ? [product.image.trim()]
        : [];

  return {
    id: String(product?._id ?? ""),
    slug: product.slug.trim(),
    shopId: product?.shopId ?? "",
    name: product?.name ?? "",
    imageUrl: normalizedImageUrls[0] ?? "",
    imageUrls: normalizedImageUrls,
    category: product?.category ?? "",
    price: Number(product?.price ?? 0),
    unit: product?.unit ?? "kg",
    stockQuantity: Number(product?.stockQuantity ?? 0),
    description: product?.description ?? "",
    customFields: product?.customFields ?? [],
    createdAt: product?.createdAt
      ? new Date(product.createdAt).toISOString()
      : "",
    updatedAt: product?.updatedAt
      ? new Date(product.updatedAt).toISOString()
      : "",
  };
}

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]/products/[productId]">,
) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id, productId } = await context.params;

  await dbConnect();

  const product = await ProductModel.findOne({
    _id: productId,
    ownerId: session.user.id,
    shopId: id,
  }).lean();

  if (!product) {
    return errorResponse("Product not found", 404);
  }

  return successResponse<ProductResponseData>({
    product: mapProduct(product),
  });
}

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]/products/[productId]">,
) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const payload = (await request.json().catch(() => null)) as
      | ProductFormValues
      | null;

    if (!payload) {
      return errorResponse("Invalid request body", 400);
    }

    const validation = productSchema.safeParse(payload);

    if (!validation.success) {
      return errorResponse("Please correct the highlighted fields.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    const { id, productId } = await context.params;

    await dbConnect();

    const product = await ProductModel.findOne({
      _id: productId,
      ownerId: session.user.id,
      shopId: id,
    });

    if (!product) {
      return errorResponse("Product not found", 404);
    }

    const imageUrls = validation.data.imageUrls.map((imageUrl) => imageUrl.trim());

    const previousName = product.name;
    const previousSlug = product.slug;
    product.name = validation.data.name.trim();
    if (!product.slug || previousName !== product.name) {
      product.slug = await generateUniqueProductSlug(product.name, id, productId);
    }
    product.set(
      "images",
      imageUrls,
    );
    product.image = imageUrls[0] ?? null;
    product.category = validation.data.category.trim();
    product.price = validation.data.price;
    product.unit = validation.data.unit;
    product.stockQuantity = validation.data.stockQuantity;
    product.description = validation.data.description?.trim() || null;
    product.set(
      "customFields",
      validation.data.customFields.map((field) => ({
        name: field.name.trim(),
        value: field.value.trim(),
      })),
    );
    let didSave = false;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        await product.save();
        didSave = true;
        break;
      } catch (error) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === 11000 &&
          attempt < 2
        ) {
          product.slug = await generateUniqueProductSlug(product.name, id, productId);
          continue;
        }

        throw error;
      }
    }

    if (!didSave) {
      throw new Error("Unable to generate a unique slug for this product.");
    }

    revalidateProductMarketplaceCache(id, productId, previousSlug, product.slug);

    return successResponse<ProductResponseData>(
      {
        product: mapProduct(product.toObject()),
      },
      "Product updated successfully.",
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to update product",
      400,
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]/products/[productId]">,
) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id, productId } = await context.params;

  await dbConnect();

  const deletedProduct = await ProductModel.findOneAndDelete({
    _id: productId,
    ownerId: session.user.id,
    shopId: id,
  });

  if (!deletedProduct) {
    return errorResponse("Product not found", 404);
  }

  revalidateProductMarketplaceCache(id, productId, deletedProduct.slug);

  return successResponse(null, "Product deleted successfully.");
}
