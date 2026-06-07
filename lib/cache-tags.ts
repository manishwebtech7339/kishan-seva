import { revalidateTag } from "next/cache";

export const marketplaceCacheTags = {
  all: "marketplace",
  shops: "marketplace:shops",
  products: "marketplace:products",
  shop: (identifier: string) => `marketplace:shop:${identifier}`,
  product: (identifier: string) => `marketplace:product:${identifier}`,
};

export const transactionCacheTags = {
  all: "transactions",
  user: (userId: string) => `transactions:user:${userId}`,
};

export const contactCacheTags = {
  all: "contacts",
  user: (userId: string) => `contacts:user:${userId}`,
  contact: (contactId: string) => `contacts:contact:${contactId}`,
};

export function revalidateMarketplaceCache() {
  revalidateTag(marketplaceCacheTags.all, "max");
  revalidateTag(marketplaceCacheTags.shops, "max");
  revalidateTag(marketplaceCacheTags.products, "max");
}

export function revalidateShopMarketplaceCache(...identifiers: Array<string | null | undefined>) {
  revalidateMarketplaceCache();

  for (const identifier of identifiers) {
    if (identifier?.trim()) {
      revalidateTag(marketplaceCacheTags.shop(identifier.trim()), "max");
    }
  }
}

export function revalidateProductMarketplaceCache(...identifiers: Array<string | null | undefined>) {
  revalidateMarketplaceCache();

  for (const identifier of identifiers) {
    if (identifier?.trim()) {
      revalidateTag(marketplaceCacheTags.product(identifier.trim()), "max");
    }
  }
}

export function revalidateUserTransactionsCache(userId: string) {
  revalidateTag(transactionCacheTags.all, { expire: 0 });
  revalidateTag(transactionCacheTags.user(userId), { expire: 0 });
}

export function revalidateUserContactsCache(
  userId: string,
  ...contactIds: Array<string | null | undefined>
) {
  revalidateTag(contactCacheTags.all, { expire: 0 });
  revalidateTag(contactCacheTags.user(userId), { expire: 0 });

  for (const contactId of contactIds) {
    if (contactId?.trim()) {
      revalidateTag(contactCacheTags.contact(contactId.trim()), {
        expire: 0,
      });
    }
  }
}
