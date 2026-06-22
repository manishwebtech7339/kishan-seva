import { NextRequest } from "next/server";
import { Types } from "mongoose";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ContactModel, ShopModel, TransactionModel } from "@/db/schemas";
import {
  revalidateUserContactsCache,
  revalidateUserTransactionsCache,
} from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { applyContactBalanceChanges } from "@/lib/contact-balances.server";
import { findOrCreateContactForUser } from "@/lib/contacts.server";
import {
  createTransactionSchema,
  type TransactionFormValues,
} from "@/lib/formSchemas";
import type { CreateTransactionResponseData } from "@/lib/types";

const transactionServerMessages: Record<string, string> = {
  requiredScope: "Choose personal or shop.",
  requiredType: "Choose income or expense.",
  invalidAmount: "Enter an amount greater than zero.",
  requiredCategory: "Choose a category.",
  requiredDate: "Choose a valid date.",
  invalidContactPhone: "Enter a valid 10-digit phone number.",
  requiredShop: "Choose a shop for shop transactions.",
  requiredContactName: "Add a name when a phone number is provided.",
  maxContactName: "Name is too long.",
  maxNote: "Notes are too long.",
  invalidBillImageUrl: "Upload a valid bill image.",
};

const transactionSchema = createTransactionSchema(
  (key) => transactionServerMessages[key] ?? key,
);

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const payload = (await request.json().catch(() => null)) as
      | TransactionFormValues
      | null;

    if (!payload) {
      return errorResponse("Invalid request body", 400);
    }

    const validation = transactionSchema.safeParse(payload);

    if (!validation.success) {
      return errorResponse("Please correct the highlighted fields.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    const { id } = await context.params;

    const database = await dbConnect();

    const transaction = await TransactionModel.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!transaction) {
      return errorResponse("Transaction not found", 404);
    }

    const selectedShop =
      validation.data.scope === "shop"
        ? await ShopModel.findOne({
            _id: validation.data.shopId,
            ownerId: session.user.id,
          })
            .select("name")
            .lean()
        : null;

    if (validation.data.scope === "shop") {
      if (!selectedShop) {
        return errorResponse("The selected shop could not be found.", 404, {
          fieldErrors: {
            shopId: ["Choose one of your saved shops."],
          },
        });
      }
    }

    const previousContactId = transaction.contactId
      ? String(transaction.contactId)
      : null;
    const previousType = transaction.type;
    const previousAmount = transaction.amount;
    const note = validation.data.note?.trim();
    const billImageUrl = validation.data.billImageUrl?.trim();
    const databaseSession = await database.startSession();
    let contactId: Awaited<ReturnType<typeof findOrCreateContactForUser>> = null;
    let contactPendingBalance: number | null = null;

    try {
      await databaseSession.withTransaction(async () => {
        contactId = await findOrCreateContactForUser({
          userId: session.user.id,
          contactId: validation.data.contactId,
          name: validation.data.contactName,
          phone: validation.data.contactPhone,
          session: databaseSession,
        });

        transaction.shopId =
          validation.data.scope === "shop"
            ? validation.data.shopId?.trim()
            : null;
        transaction.scope = validation.data.scope;
        transaction.type = validation.data.type;
        transaction.category = validation.data.category;
        transaction.amount = validation.data.amount;
        transaction.date = new Date(`${validation.data.date}T12:00:00`);
        transaction.note = note || null;
        transaction.billImageUrl = billImageUrl || null;
        transaction.contactId = contactId;

        await transaction.save({ session: databaseSession });
        await applyContactBalanceChanges({
          userId: session.user.id,
          changes: [
            {
              contactId: previousContactId,
              type: previousType,
              amount: previousAmount,
              direction: -1,
            },
            {
              contactId: contactId ? String(contactId) : null,
              type: transaction.type,
              amount: transaction.amount,
              direction: 1,
            },
          ],
          session: databaseSession,
        });

        if (contactId) {
          const contact = await ContactModel.findById(contactId)
            .select({ pendingBalance: 1 })
            .session(databaseSession)
            .lean<{ pendingBalance?: number | null } | null>();
          contactPendingBalance = contact?.pendingBalance ?? 0;
        }
      });
    } finally {
      await databaseSession.endSession();
    }

    revalidateUserTransactionsCache(session.user.id);
    revalidateUserContactsCache(
      session.user.id,
      previousContactId,
      contactId ? String(contactId) : null,
    );

    return successResponse<CreateTransactionResponseData>(
      {
        transactionId: String(transaction._id),
        contactId: contactId ? String(contactId) : null,
        transaction: {
          id: String(transaction._id),
          amount: transaction.amount,
          category: transaction.category,
          type: transaction.type,
          scope: transaction.scope,
          date: transaction.date.toISOString(),
          note: transaction.note ?? null,
          shopId: transaction.shopId ? String(transaction.shopId) : null,
          shopName: selectedShop?.name ?? null,
          contactId: contactId ? String(contactId) : null,
          contactName: validation.data.contactName?.trim() || null,
          contactPhone: validation.data.contactPhone?.trim() || null,
          contactPendingBalance,
          billImageUrl: transaction.billImageUrl ?? null,
        },
      },
      "Transaction updated successfully.",
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to update transaction",
      400,
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await context.params;

    if (!Types.ObjectId.isValid(id)) {
      return errorResponse("Transaction not found", 404);
    }

    const database = await dbConnect();

    const transaction = await TransactionModel.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!transaction) {
      return errorResponse("Transaction not found", 404);
    }

    const contactId = transaction.contactId ? String(transaction.contactId) : null;

    const databaseSession = await database.startSession();

    try {
      await databaseSession.withTransaction(async () => {
        await transaction.deleteOne({ session: databaseSession });
        await applyContactBalanceChanges({
          userId: session.user.id,
          changes: [{
            contactId,
            type: transaction.type,
            amount: transaction.amount,
            direction: -1,
          }],
          session: databaseSession,
        });
      });
    } finally {
      await databaseSession.endSession();
    }

    revalidateUserTransactionsCache(session.user.id);
    revalidateUserContactsCache(session.user.id, contactId);

    return successResponse(null, "Transaction deleted successfully.");
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to delete transaction",
      400,
    );
  }
}
