import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ProductModel, ShopModel } from "@/db/schemas";
import { revalidateProductMarketplaceCache } from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  createProductSchema,
  type ProductFormValues,
} from "@/lib/formSchemas";
import { generateUniqueProductSlug } from "@/lib/slugs";
import type {
  ProductDto,
  ProductResponseData,
  ProductsResponseData,
} from "@/lib/types";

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
  context: RouteContext<"/api/users/shops/[id]/products">,
) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id } = await context.params;

  await dbConnect();

  const shopExists = await ShopModel.exists({
    _id: id,
    ownerId: session.user.id,
  });

  if (!shopExists) {
    return errorResponse("Shop not found", 404);
  }

  const products = await ProductModel.find({
    ownerId: session.user.id,
    shopId: id,
  })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean();

  return successResponse<ProductsResponseData>({
    products: products.map(mapProduct),
  });
}

export async function POST(
  request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]/products">,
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

    const { id } = await context.params;

    await dbConnect();

    const shopExists = await ShopModel.exists({
      _id: id,
      ownerId: session.user.id,
    });

    if (!shopExists) {
      return errorResponse("The selected shop could not be found.", 404);
    }

    const imageUrls = validation.data.imageUrls.map((imageUrl) => imageUrl.trim());

    let product = null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        product = await ProductModel.create({
          shopId: id,
          ownerId: session.user.id,
          name: validation.data.name.trim(),
          slug: await generateUniqueProductSlug(validation.data.name, id),
          images: imageUrls,
          image: imageUrls[0] ?? null,
          category: validation.data.category.trim(),
          price: validation.data.price,
          unit: validation.data.unit,
          stockQuantity: validation.data.stockQuantity,
          description: validation.data.description?.trim() || null,
          customFields: validation.data.customFields.map((field) => ({
            name: field.name.trim(),
            value: field.value.trim(),
          })),
        });
        break;
      } catch (error) {
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === 11000 &&
          attempt < 2
        ) {
          continue;
        }

        throw error;
      }
    }

    if (!product) {
      throw new Error("Unable to generate a unique slug for this product.");
    }

    revalidateProductMarketplaceCache(id, String(product._id), product.slug);

    return successResponse<ProductResponseData>(
      {
        product: mapProduct(product.toObject()),
      },
      "Product created successfully.",
      201,
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save product",
      400,
    );
  }
}
