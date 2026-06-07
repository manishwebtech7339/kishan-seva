import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { Types } from "mongoose";

import { dbConnect } from "@/db";
import { ContactModel, TransactionModel } from "@/db/schemas";
import { contactCacheTags, transactionCacheTags } from "@/lib/cache-tags";
import type { ContactDto, TransactionCategory } from "@/lib/types";

type ContactRecord = {
  _id: unknown;
  name: string;
  phone?: string | null;
  notes?: string | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

export function mapContact(contact: ContactRecord): ContactDto {
  return {
    id: String(contact._id),
    name: contact.name,
    phone: contact.phone ?? null,
    notes: contact.notes ?? null,
    createdAt: contact.createdAt?.toISOString() ?? null,
    updatedAt: contact.updatedAt?.toISOString() ?? null,
  };
}

export async function findOrCreateContactForUser({
  userId,
  contactId,
  name,
  phone,
}: {
  userId: string;
  contactId?: string | null;
  name?: string | null;
  phone?: string | null;
}) {
  const trimmedContactId = contactId?.trim();

  if (trimmedContactId) {
    if (!Types.ObjectId.isValid(trimmedContactId)) {
      throw new Error("Selected contact is invalid.");
    }

    const contact = await ContactModel.findOne({
      _id: trimmedContactId,
      userId,
    }).select({ _id: 1 });

    if (!contact) {
      throw new Error("Selected contact could not be found.");
    }

    return contact._id;
  }

  const trimmedName = name?.trim();
  const trimmedPhone = phone?.trim();

  if (!trimmedName) {
    return null;
  }

  if (trimmedPhone) {
    const existingContact = await ContactModel.findOneAndUpdate(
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

    return existingContact._id;
  }

  const existingByName = await ContactModel.findOne({
    userId,
    name: trimmedName,
    phone: null,
  }).select({ _id: 1 });

  if (existingByName) {
    return existingByName._id;
  }

  const contact = await ContactModel.create({
    userId,
    name: trimmedName,
    phone: null,
    notes: null,
  });

  return contact._id;
}

export async function getUserContacts(userId: string, search = "") {
  "use cache";

  cacheLife("hours");
  cacheTag(contactCacheTags.all, contactCacheTags.user(userId));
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

  const contacts = await ContactModel.find(query)
    .sort({ name: 1, updatedAt: -1 })
    .limit(50)
    .lean<ContactRecord[]>();

  return contacts.map(mapContact);
}

export type ContactLedgerData = {
  contact: ContactDto;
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

export async function getContactLedger(userId: string, contactId: string) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    contactCacheTags.all,
    contactCacheTags.user(userId),
    contactCacheTags.contact(contactId),
    transactionCacheTags.user(userId),
  );
  await dbConnect();

  if (!Types.ObjectId.isValid(contactId)) {
    return null;
  }

  const contact = await ContactModel.findOne({
    _id: contactId,
    userId,
  }).lean<ContactRecord | null>();

  if (!contact) {
    return null;
  }

  const contactObjectId = new Types.ObjectId(contactId);
  const [summary] = await TransactionModel.aggregate<{
    credit: number;
    debit: number;
    transactionCount: number;
  }>([
    {
      $match: {
        userId,
        contactId: contactObjectId,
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
    ContactLedgerData["transactions"][number]
  >([
    {
      $match: {
        userId,
        contactId: contactObjectId,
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
    contact: mapContact(contact),
    totals: {
      credit,
      debit,
      balance: credit - debit,
      transactionCount: summary?.transactionCount ?? 0,
    },
    transactions,
  } satisfies ContactLedgerData;
}
