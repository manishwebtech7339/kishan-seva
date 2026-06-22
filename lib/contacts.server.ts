import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { Types, type ClientSession } from "mongoose";

import { dbConnect } from "@/db";
import { ContactModel, TransactionModel } from "@/db/schemas";
import { contactCacheTags, transactionCacheTags } from "@/lib/cache-tags";
import type { ContactDto, TransactionCategory } from "@/lib/types";

type ContactRecord = {
  _id: unknown;
  name: string;
  phone?: string | null;
  notes?: string | null;
  totalGiven?: number | null;
  totalReceived?: number | null;
  pendingBalance?: number | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

export function mapContact(contact: ContactRecord): ContactDto {
  return {
    id: String(contact._id),
    name: contact.name,
    phone: contact.phone ?? null,
    notes: contact.notes ?? null,
    totalGiven: contact.totalGiven ?? 0,
    totalReceived: contact.totalReceived ?? 0,
    pendingBalance: contact.pendingBalance ?? 0,
    createdAt: contact.createdAt?.toISOString() ?? null,
    updatedAt: contact.updatedAt?.toISOString() ?? null,
  };
}

export async function findOrCreateContactForUser({
  userId,
  contactId,
  name,
  phone,
  session,
}: {
  userId: string;
  contactId?: string | null;
  name?: string | null;
  phone?: string | null;
  session?: ClientSession;
}) {
  const trimmedContactId = contactId?.trim();

  if (trimmedContactId) {
    if (!Types.ObjectId.isValid(trimmedContactId)) {
      throw new Error("Selected contact is invalid.");
    }

    const contact = await ContactModel.findOne({
      _id: trimmedContactId,
      userId,
    })
      .select({ _id: 1 })
      .session(session ?? null)
      .lean<{ _id: Types.ObjectId } | null>();

    if (!contact) {
      throw new Error("Selected contact could not be found.");
    }

    return contact._id;
  }

  const trimmedName = name?.trim();

  if (!trimmedName) {
    return null;
  }

  const normalizedName = trimmedName.toLowerCase();
  const trimmedPhone = phone?.trim();

  // Find contact by NAME only
  let contact = await ContactModel.findOne({
    userId,
    name: normalizedName,
  }).session(session ?? null);

  if (contact) {
    // Add phone only if existing contact doesn't have one
    if (
      trimmedPhone &&
      (!contact.phone || contact.phone.trim() === "")
    ) {
      contact.phone = trimmedPhone;
      await contact.save({ session });
    }

    return contact._id;
  }

  // Create new contact
  [contact] = await ContactModel.create(
    [{
      userId,
      name: normalizedName,
      phone: trimmedPhone || null,
      notes: null,
    }],
    { session },
  );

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
    .lean<ContactRecord[]>();

  return contacts.map(mapContact);
}

export type ContactLedgerData = {
  contact: ContactDto;
  totals: {
    totalGiven: number;
    totalReceived: number;
    pendingBalance: number;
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

  const totalGiven = contact.totalGiven ?? 0;
  const totalReceived = contact.totalReceived ?? 0;

  return {
    contact: mapContact(contact),
    totals: {
      totalGiven,
      totalReceived,
      pendingBalance: contact.pendingBalance ?? totalGiven - totalReceived,
      transactionCount: transactions.length,
    },
    transactions,
  } satisfies ContactLedgerData;
}
