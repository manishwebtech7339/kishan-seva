import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { Types } from "mongoose";

import { dbConnect } from "@/db";
import { CustomerModel, TransactionModel } from "@/db/schemas";
import { customerCacheTags, transactionCacheTags } from "@/lib/cache-tags";
import type { CustomerDto, TransactionCategory } from "@/lib/types";

type CustomerRecord = {
  _id: unknown;
  name: string;
  phone?: string | null;
  notes?: string | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

export function mapCustomer(customer: CustomerRecord): CustomerDto {
  return {
    id: String(customer._id),
    name: customer.name,
    phone: customer.phone ?? null,
    notes: customer.notes ?? null,
    createdAt: customer.createdAt?.toISOString() ?? null,
    updatedAt: customer.updatedAt?.toISOString() ?? null,
  };
}

export async function findOrCreateCustomerForUser({
  userId,
  customerId,
  name,
  phone,
}: {
  userId: string;
  customerId?: string | null;
  name?: string | null;
  phone?: string | null;
}) {
  const trimmedCustomerId = customerId?.trim();

  if (trimmedCustomerId) {
    if (!Types.ObjectId.isValid(trimmedCustomerId)) {
      throw new Error("Selected customer is invalid.");
    }

    const customer = await CustomerModel.findOne({
      _id: trimmedCustomerId,
      userId,
    }).select({ _id: 1 });

    if (!customer) {
      throw new Error("Selected customer could not be found.");
    }

    return customer._id;
  }

  const trimmedName = name?.trim();
  const trimmedPhone = phone?.trim();

  if (!trimmedName) {
    return null;
  }

  if (trimmedPhone) {
    const existingCustomer = await CustomerModel.findOneAndUpdate(
      {
        userId,
        phone: trimmedPhone,
      },
      {
        $setOnInsert: {
          userId,
          name: trimmedName,
          phone: trimmedPhone,
          notes: null,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    ).select({ _id: 1 });

    return existingCustomer._id;
  }

  const existingByName = await CustomerModel.findOne({
    userId,
    name: trimmedName,
    phone: null,
  }).select({ _id: 1 });

  if (existingByName) {
    return existingByName._id;
  }

  const customer = await CustomerModel.create({
    userId,
    name: trimmedName,
    phone: null,
    notes: null,
  });

  return customer._id;
}

export async function getUserCustomers(userId: string, search = "") {
  "use cache";

  cacheLife("hours");
  cacheTag(customerCacheTags.all, customerCacheTags.user(userId));
  await dbConnect();

  const trimmedSearch = search.trim();
  const query =
    trimmedSearch.length > 0
      ? {
          userId,
          $or: [
            { name: { $regex: trimmedSearch, $options: "i" } },
            { phone: { $regex: trimmedSearch, $options: "i" } },
          ],
        }
      : { userId };

  const customers = await CustomerModel.find(query)
    .sort({ name: 1, updatedAt: -1 })
    .limit(50)
    .lean<CustomerRecord[]>();

  return customers.map(mapCustomer);
}

export type CustomerLedgerData = {
  customer: CustomerDto;
  totals: {
    credit: number;
    debit: number;
    balance: number;
    transactionCount: number;
  };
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
    billImageUrl: string | null;
  }>;
};

export async function getCustomerLedger(userId: string, customerId: string) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    customerCacheTags.all,
    customerCacheTags.user(userId),
    customerCacheTags.customer(customerId),
    transactionCacheTags.user(userId),
  );
  await dbConnect();

  if (!Types.ObjectId.isValid(customerId)) {
    return null;
  }

  const customer = await CustomerModel.findOne({
    _id: customerId,
    userId,
  }).lean<CustomerRecord | null>();

  if (!customer) {
    return null;
  }

  const customerObjectId = new Types.ObjectId(customerId);
  const [summary] = await TransactionModel.aggregate<{
    credit: number;
    debit: number;
    transactionCount: number;
  }>([
    {
      $match: {
        userId,
        customerId: customerObjectId,
      },
    },
    {
      $group: {
        _id: null,
        credit: {
          $sum: {
            $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
          },
        },
        debit: {
          $sum: {
            $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
          },
        },
        transactionCount: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        credit: 1,
        debit: 1,
        transactionCount: 1,
      },
    },
  ]);

  const transactions = await TransactionModel.aggregate<
    CustomerLedgerData["transactions"][number]
  >([
    {
      $match: {
        userId,
        customerId: customerObjectId,
      },
    },
    { $sort: { date: -1, createdAt: -1 } },
    {
      $lookup: {
        from: "shops",
        let: { shopId: { $toObjectId: "$shopId" } },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$shopId"],
              },
            },
          },
          { $project: { name: 1 } },
        ],
        as: "shop",
      },
    },
    {
      $project: {
        _id: 0,
        id: { $toString: "$_id" },
        amount: 1,
        category: 1,
        type: 1,
        scope: 1,
        date: { $dateToString: { date: "$date" } },
        note: { $ifNull: ["$note", null] },
        shopId: { $ifNull: ["$shopId", null] },
        shopName: {
          $ifNull: [{ $arrayElemAt: ["$shop.name", 0] }, null],
        },
        billImageUrl: { $ifNull: ["$billImageUrl", null] },
      },
    },
  ]);

  const credit = summary?.credit ?? 0;
  const debit = summary?.debit ?? 0;

  return {
    customer: mapCustomer(customer),
    totals: {
      credit,
      debit,
      balance: credit - debit,
      transactionCount: summary?.transactionCount ?? 0,
    },
    transactions,
  } satisfies CustomerLedgerData;
}
