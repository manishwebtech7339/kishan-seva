import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { dbConnect } from "@/db";
import { CustomerModel, ShopModel, TransactionModel } from "@/db/schemas";
import { transactionCacheTags } from "@/lib/cache-tags";
import type { TransactionCategory } from "@/lib/types";

export type TransactionSummary = {
  income: number;
  expense: number;
};

export type HomeTransactionItem = {
  id: string;
  category: TransactionCategory;
  type: "income" | "expense";
  scope: "personal" | "shop";
  amount: number;
  date: string;
  note: string | null;
  customerId: string | null;
  customerName: string | null;
  shopName: string | null;
};

export type TransactionHistoryData = {
  shops: Array<{
    id: string;
    name: string;
  }>;
  transactions: Array<{
    id: string;
    amount: number;
    category: TransactionCategory;
    type: "income" | "expense";
    scope: "personal" | "shop";
    date: string;
    note: string | null;
    shopId: string | null;
    shopName: string | null;
    customerId: string | null;
    customerName: string | null;
    customerPhone: string | null;
    billImageUrl: string | null;
  }>;
};

function tagUserTransactions(userId: string) {
return cacheTag(transactionCacheTags.all, transactionCacheTags.user(userId));
}

function summarizeTransactions(
  transactions: Array<{ type: "income" | "expense"; amount: number }>,
): TransactionSummary {
  return transactions.reduce(
    (summary, transaction) => {
      if (transaction.type === "income") {
        summary.income += transaction.amount;
      } else {
        summary.expense += transaction.amount;
      }

      return summary;
    },
    {
      income: 0,
      expense: 0,
    },
  );
}

export async function getUserTransactionSummary(userId: string) {
  "use cache";

  cacheLife("hours");
  tagUserTransactions(userId);
  await dbConnect();

  const transactions = await TransactionModel.find({
    userId,
  })
    .select({ type: 1, amount: 1 })
    .lean<Array<{ type: "income" | "expense"; amount: number }>>();

  return summarizeTransactions(transactions);
}

export async function getUserMonthlyTransactionSummary(
  userId: string,
  monthStartIso: string,
) {
  "use cache";

  cacheLife("hours");
  tagUserTransactions(userId);
  await dbConnect();

  const [summary] = await TransactionModel.aggregate<{
    income?: number;
    expense?: number;
  }>([
    {
      $match: {
        userId,
        date: { $gte: new Date(monthStartIso) },
      },
    },
    {
      $group: {
        _id: null,
        income: {
          $sum: {
            $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
          },
        },
        expense: {
          $sum: {
            $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        income: 1,
        expense: 1,
      },
    },
  ]);

  return {
    income: summary?.income ?? 0,
    expense: summary?.expense ?? 0,
  } satisfies TransactionSummary;
}

export async function getHomeRecentTransactions(userId: string) {
  "use cache";

  cacheLife("hours");
  tagUserTransactions(userId);
  await dbConnect();

  const recentTransactions = await TransactionModel.find({
    userId,
  })
    .sort({ date: -1, createdAt: -1 })
    .limit(4)
    .select({
      category: 1,
      type: 1,
      scope: 1,
      amount: 1,
      date: 1,
      note: 1,
      customerId: 1,
      shopId: 1,
    })
    .lean();

  const [shops, customers] = await Promise.all([
    getShopsByTransactionShopIds(userId, recentTransactions),
    getCustomersByTransactionCustomerIds(userId, recentTransactions),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );
  const customerById = new Map(
    customers.map((customer) => [String(customer._id), customer] as const),
  );

  return recentTransactions.map((transaction) => ({
    id: String(transaction._id),
    category: transaction.category,
    type: transaction.type,
    scope: transaction.scope,
    amount: transaction.amount,
    date: transaction.date.toISOString(),
    note: transaction.note ?? null,
    customerId: transaction.customerId ? String(transaction.customerId) : null,
    customerName: transaction.customerId
      ? (customerById.get(String(transaction.customerId))?.name ?? null)
      : null,
    shopName: transaction.shopId
      ? (shopNameById.get(String(transaction.shopId)) ?? null)
      : null,
  })) satisfies HomeTransactionItem[];
}

export async function getUserTransactionHistory(userId: string) {
  "use cache";

  cacheLife("hours");
  tagUserTransactions(userId);
  await dbConnect();

  const [shops, transactions] = await Promise.all([
    ShopModel.find({
      ownerId: userId,
    })
      .sort({ name: 1, createdAt: -1 })
      .select({ name: 1 })
      .lean<Array<{ _id: unknown; name: string }>>(),
    TransactionModel.find({
      userId,
    })
    .sort({ date: -1, createdAt: -1 })
    .select({
      amount: 1,
      category: 1,
      type: 1,
      scope: 1,
      date: 1,
      note: 1,
      shopId: 1,
      customerId: 1,
      billImageUrl: 1,
    })
    .lean(),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );
  const customers = await getCustomersByTransactionCustomerIds(
    userId,
    transactions,
  );
  const customerById = new Map(
    customers.map((customer) => [String(customer._id), customer] as const),
  );

  return {
    shops: shops.map((shop) => ({
      id: String(shop._id),
      name: shop.name,
    })),
    transactions: transactions.map((transaction) => ({
      id: String(transaction._id),
      amount: transaction.amount,
      category: transaction.category,
      type: transaction.type,
      scope: transaction.scope,
      date: transaction.date.toISOString(),
      note: transaction.note ?? null,
      shopId: transaction.shopId ?? null,
      shopName: transaction.shopId
        ? (shopNameById.get(String(transaction.shopId)) ?? null)
        : null,
      customerId: transaction.customerId ? String(transaction.customerId) : null,
      customerName: transaction.customerId
        ? (customerById.get(String(transaction.customerId))?.name ?? null)
        : null,
      customerPhone: transaction.customerId
        ? (customerById.get(String(transaction.customerId))?.phone ?? null)
        : null,
      billImageUrl: transaction.billImageUrl ?? null,
    })),
  } satisfies TransactionHistoryData;
}

function getTransactionShopIds(
  transactions: Array<{ shopId?: unknown | null }>,
) {
  return Array.from(
    new Set(
      transactions
        .map((transaction) => transaction.shopId)
        .filter(Boolean)
        .map((shopId) => String(shopId)),
    ),
  );
}

function getTransactionCustomerIds(
  transactions: Array<{ customerId?: unknown | null }>,
) {
  return Array.from(
    new Set(
      transactions
        .map((transaction) => transaction.customerId)
        .filter(Boolean)
        .map((customerId) => String(customerId)),
    ),
  );
}

async function getShopsByTransactionShopIds(
  userId: string,
  transactions: Array<{ shopId?: unknown | null }>,
) {
  const shopIds = getTransactionShopIds(transactions);

  if (shopIds.length === 0) {
    return [];
  }

  return ShopModel.find({
    ownerId: userId,
    _id: { $in: shopIds },
  })
    .select({ name: 1 })
    .lean<Array<{ _id: unknown; name: string }>>();
}

async function getCustomersByTransactionCustomerIds(
  userId: string,
  transactions: Array<{ customerId?: unknown | null }>,
) {
  const customerIds = getTransactionCustomerIds(transactions);

  if (customerIds.length === 0) {
    return [];
  }

  return CustomerModel.find({
    userId,
    _id: { $in: customerIds },
  })
    .select({ name: 1, phone: 1 })
    .lean<Array<{ _id: unknown; name: string; phone?: string | null }>>();
}
