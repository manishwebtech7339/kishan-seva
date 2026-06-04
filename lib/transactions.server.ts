import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { dbConnect } from "@/db";
import { ShopModel, TransactionModel } from "@/db/schemas";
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
  referenceName: string | null;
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
    referenceName: string | null;
    referencePhone: string | null;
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
      reference: 1,
      shopId: 1,
    })
    .lean();

  const shopIds = Array.from(
    new Set(
      recentTransactions
        .map((transaction) => transaction.shopId)
        .filter(Boolean)
        .map((shopId) => String(shopId)),
    ),
  );
  const shops =
    shopIds.length > 0
      ? await ShopModel.find({
          ownerId: userId,
          _id: { $in: shopIds },
        })
          .select({ name: 1 })
          .lean<Array<{ _id: unknown; name: string }>>()
      : [];

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );

  return recentTransactions.map((transaction) => ({
    id: String(transaction._id),
    category: transaction.category,
    type: transaction.type,
    scope: transaction.scope,
    amount: transaction.amount,
    date: transaction.date.toISOString(),
    note: transaction.note ?? null,
    referenceName: transaction.reference?.name ?? null,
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
      reference: 1,
      billImageUrl: 1,
    })
    .lean(),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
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
      referenceName: transaction.reference?.name ?? null,
      referencePhone: transaction.reference?.phone ?? null,
      billImageUrl: transaction.billImageUrl ?? null,
    })),
  } satisfies TransactionHistoryData;
}
