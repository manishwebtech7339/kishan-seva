import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { dbConnect } from "@/db";
import { ContactModel, ShopModel, TransactionModel } from "@/db/schemas";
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
  contactId: string | null;
  contactName: string | null;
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
    contactId: string | null;
    contactName: string | null;
    contactPhone: string | null;
    contactPendingBalance: number | null;
    billImageUrl: string | null;
  }>;
};

export type TransactionMonthRange = {
  fromMonth: string;
  toMonth: string;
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
      contactId: 1,
      shopId: 1,
    })
    .lean();

  const [shops, contacts] = await Promise.all([
    getShopsByTransactionShopIds(userId, recentTransactions),
    getContactsByTransactionContactIds(userId, recentTransactions),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );
  const contactById = new Map(
    contacts.map((contact) => [String(contact._id), contact] as const),
  );

  return recentTransactions.map((transaction) => ({
    id: String(transaction._id),
    category: transaction.category,
    type: transaction.type,
    scope: transaction.scope,
    amount: transaction.amount,
    date: transaction.date.toISOString(),
    note: transaction.note ?? null,
    contactId: transaction.contactId ? String(transaction.contactId) : null,
    contactName: transaction.contactId
      ? (contactById.get(String(transaction.contactId))?.name ?? null)
      : null,
    shopName: transaction.shopId
      ? (shopNameById.get(String(transaction.shopId)) ?? null)
      : null,
  })) satisfies HomeTransactionItem[];
}

export async function getUserTransactionHistory(
  userId: string,
  monthRange?: Partial<TransactionMonthRange>,
) {
  "use cache";

  cacheLife("hours");
  tagUserTransactions(userId);
  await dbConnect();
  const range = parseTransactionMonthRange(monthRange);

  const [shops, transactions] = await Promise.all([
    ShopModel.find({
      ownerId: userId,
    })
      .sort({ name: 1, createdAt: -1 })
      .select({ name: 1 })
      .lean<Array<{ _id: unknown; name: string }>>(),
    TransactionModel.find({
      userId,
      date: {
        $gte: range.fromDate,
        $lt: range.toDate,
      },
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
      contactId: 1,
      billImageUrl: 1,
    })
    .lean(),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );
  const contacts = await getContactsByTransactionContactIds(
    userId,
    transactions,
  );
  const contactById = new Map(
    contacts.map((contact) => [String(contact._id), contact] as const),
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
      contactId: transaction.contactId ? String(transaction.contactId) : null,
      contactName: transaction.contactId
        ? (contactById.get(String(transaction.contactId))?.name ?? null)
        : null,
      contactPhone: transaction.contactId
        ? (contactById.get(String(transaction.contactId))?.phone ?? null)
        : null,
      contactPendingBalance: transaction.contactId
        ? (contactById.get(String(transaction.contactId))?.pendingBalance ?? 0)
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

function getTransactionContactIds(
  transactions: Array<{ contactId?: unknown | null }>,
) {
  return Array.from(
    new Set(
      transactions
        .map((transaction) => transaction.contactId)
        .filter(Boolean)
        .map((contactId) => String(contactId)),
    ),
  );
}

export function getCurrentTransactionMonthRange(): TransactionMonthRange {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return {
    fromMonth: `${now.getFullYear()}-${month}`,
    toMonth: `${now.getFullYear()}-${month}`,
  };
}

export function parseTransactionMonthRange(
  range?: Partial<TransactionMonthRange>,
) {
  const fallback = getCurrentTransactionMonthRange();
  const fromMonth = isValidMonthKey(range?.fromMonth)
    ? range.fromMonth
    : fallback.fromMonth;
  const toMonth = isValidMonthKey(range?.toMonth) ? range.toMonth : fromMonth;
  const fromDate = getMonthStart(fromMonth);
  const toDate = getNextMonthStart(toMonth);

  if (fromDate.getTime() <= toDate.getTime()) {
    return {
      fromMonth,
      toMonth,
      fromDate,
      toDate,
    };
  }

  return {
    fromMonth: toMonth,
    toMonth: fromMonth,
    fromDate: getMonthStart(toMonth),
    toDate: getNextMonthStart(fromMonth),
  };
}

function isValidMonthKey(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) {
    return false;
  }

  const month = Number(value.slice(5, 7));

  return month >= 1 && month <= 12;
}

function getMonthStart(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(year, month - 1, 1);
}

function getNextMonthStart(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(year, month, 1);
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

async function getContactsByTransactionContactIds(
  userId: string,
  transactions: Array<{ contactId?: unknown | null }>,
) {
  const contactIds = getTransactionContactIds(transactions);

  if (contactIds.length === 0) {
    return [];
  }

  return ContactModel.find({
    userId,
    _id: { $in: contactIds },
  })
    .select({ name: 1, phone: 1, pendingBalance: 1 })
    .lean<
      Array<{
        _id: unknown;
        name: string;
        phone?: string | null;
        pendingBalance?: number | null;
      }>
    >();
}
