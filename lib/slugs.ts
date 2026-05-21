import slugify from "slugify";

import { ProductModel, ShopModel } from "@/db/schemas";

const maxSlugLength = 80;

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function trimSlug(value: string) {
  return value.slice(0, maxSlugLength).replace(/^-+|-+$/g, "");
}

function createBaseSlug(value: string, fallback: string) {
  const normalizedValue = slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  });

  return trimSlug(normalizedValue) || fallback;
}

function buildSlugRegex(baseSlug: string) {
  return new RegExp(`^${escapeRegex(baseSlug)}(?:-(\\d+))?$`);
}

function appendSlugSuffix(baseSlug: string, suffixNumber: number) {
  const suffix = `-${suffixNumber}`;
  return `${trimSlug(baseSlug.slice(0, maxSlugLength - suffix.length))}${suffix}`;
}

function pickUniqueSlug(baseSlug: string, existingSlugs: string[]) {
  let hasExactMatch = false;
  let highestSuffix = 0;
  const slugPattern = buildSlugRegex(baseSlug);

  for (const existingSlug of existingSlugs) {
    const match = slugPattern.exec(existingSlug);

    if (!match) {
      continue;
    }

    if (!match[1]) {
      hasExactMatch = true;
      continue;
    }

    const suffixValue = Number.parseInt(match[1], 10);

    if (Number.isFinite(suffixValue)) {
      highestSuffix = Math.max(highestSuffix, suffixValue);
    }
  }

  if (!hasExactMatch) {
    return baseSlug;
  }

  return appendSlugSuffix(baseSlug, highestSuffix + 1);
}

async function resolveUniqueSlug({
  baseSlug,
  fallback,
  filter,
  excludeId,
  type,
}: {
  baseSlug: string;
  fallback: string;
  filter: Record<string, unknown>;
  excludeId?: string;
  type: "product" | "shop";
}) {
  const normalizedBaseSlug = createBaseSlug(baseSlug, fallback);
  const slugFilter = {
    ...filter,
    slug: buildSlugRegex(normalizedBaseSlug),
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  };
  const records =
    type === "shop"
      ? await ShopModel.find(slugFilter)
          .select({ slug: 1 })
          .lean<Array<{ slug: string }>>()
      : await ProductModel.find(slugFilter)
          .select({ slug: 1 })
          .lean<Array<{ slug: string }>>();

  return pickUniqueSlug(
    normalizedBaseSlug,
    records.map((record) => record.slug.trim()).filter(Boolean),
  );
}

export async function generateUniqueShopSlug(name: string, excludeId?: string) {
  return resolveUniqueSlug({
    baseSlug: name,
    fallback: "shop",
    filter: {},
    excludeId,
    type: "shop",
  });
}

export async function generateUniqueProductSlug(
  name: string,
  shopId: string,
  excludeId?: string,
) {
  return resolveUniqueSlug({
    baseSlug: name,
    fallback: "product",
    filter: { shopId },
    excludeId,
    type: "product",
  });
}

export function getDocumentSlugPath(value: { slug: string }) {
  return value.slug.trim();
}
