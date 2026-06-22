import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import {
  ContactModel,
  ShopModel,
  TransactionModel,
} from "@/db/schemas";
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
import {
  getUserTransactionHistory,
  type TransactionHistoryData,
} from "@/lib/transactions.server";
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

export async function GET(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const searchParams = request.nextUrl.searchParams;
    const history = await getUserTransactionHistory(session.user.id, {
      fromMonth: searchParams.get("fromMonth") ?? undefined,
      toMonth: searchParams.get("toMonth") ?? undefined,
    });

    return successResponse<TransactionHistoryData>(
      history,
      "Transactions loaded successfully.",
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to load transactions",
      400,
    );
  }
}

export async function POST(request: NextRequest) {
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

    const database = await dbConnect();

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

    const note = validation.data.note?.trim();
    const billImageUrl = validation.data.billImageUrl?.trim();
    const transactionDate = new Date(`${validation.data.date}T12:00:00`);
    const databaseSession = await database.startSession();
    let contactId: Awaited<ReturnType<typeof findOrCreateContactForUser>> = null;
    let contactPendingBalance: number | null = null;
    const resultHolder: {
      transaction?: CreateTransactionResponseData["transaction"];
    } = {};

    try {
      await databaseSession.withTransaction(async () => {
        contactId = await findOrCreateContactForUser({
          userId: session.user.id,
          contactId: validation.data.contactId,
          name: validation.data.contactName,
          phone: validation.data.contactPhone,
          session: databaseSession,
        });

        const [transaction] = await TransactionModel.create(
          [{
            userId: session.user.id,
            shopId:
              validation.data.scope === "shop"
                ? validation.data.shopId?.trim()
                : null,
            scope: validation.data.scope,
            type: validation.data.type,
            category: validation.data.category,
            amount: validation.data.amount,
            date: transactionDate,
            note: note || null,
            billImageUrl: billImageUrl || null,
            contactId,
          }],
          { session: databaseSession },
        );

        await applyContactBalanceChanges({
          userId: session.user.id,
          changes: [{
            contactId: contactId ? String(contactId) : null,
            type: transaction.type,
            amount: transaction.amount,
            direction: 1,
          }],
          session: databaseSession,
        });
        resultHolder.transaction = {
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
          contactPendingBalance: null,
          billImageUrl: transaction.billImageUrl ?? null,
        };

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

    const transactionData = resultHolder.transaction;

    if (!transactionData) {
      throw new Error("Unable to save transaction");
    }
    transactionData.contactPendingBalance = contactPendingBalance;

    revalidateUserTransactionsCache(session.user.id);
    revalidateUserContactsCache(session.user.id, String(contactId ?? ""));

    return successResponse<CreateTransactionResponseData>(
      {
        transactionId: transactionData.id,
        contactId: contactId ? String(contactId) : null,
        transaction: transactionData,
      },
      "Transaction saved successfully.",
      201,
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save transaction",
      400,
    );
  }
}
