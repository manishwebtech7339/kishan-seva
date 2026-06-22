import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { TransactionModel } from "@/db/schemas";
import {
  revalidateUserContactsCache,
  revalidateUserTransactionsCache,
} from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { applyContactBalanceChanges } from "@/lib/contact-balances.server";
import { findOrCreateContactForUser } from "@/lib/contacts.server";
import {
  khatabookImportRequestSchema,
  mapKhatabookTypeToTransactionType,
} from "@/lib/khatabook-import";


export type KhatabookImportResponseData = {
  importedCount: number;
};

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const payload = (await request.json().catch(() => null)) as unknown;
    const validation = khatabookImportRequestSchema.safeParse(payload);

    if (!validation.success) {
      return errorResponse("Please review the selected records.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    const database = await dbConnect();
    const databaseSession = await database.startSession();
    const contactMap = new Map<string, string | null>();
    let contactIds: Array<string | null> = [];

    try {
      await databaseSession.withTransaction(async () => {
        for (const record of validation.data.records) {
          const normalizedName = record.name.trim().toLowerCase();

          if (!contactMap.has(normalizedName)) {
            const contactId = await findOrCreateContactForUser({
              userId: session.user.id,
              name: normalizedName,
              session: databaseSession,
            });

            contactMap.set(
              normalizedName,
              contactId ? String(contactId) : null,
            );
          }
        }

        contactIds = validation.data.records.map((record) =>
          contactMap.get(record.name.trim().toLowerCase()) ?? null,
        );
        const transactions = validation.data.records.map((record, index) => ({
          userId: session.user.id,
          shopId: null,
          scope: "personal" as const,
          type: mapKhatabookTypeToTransactionType(record.type),
          category: "other" as const,
          amount: record.amount,
          date: new Date(`${record.date}T12:00:00`),
          note: record.note?.trim() || "",
          contactId: contactIds[index],
          billImageUrl: null,
        }));

        await TransactionModel.insertMany(transactions, {
          session: databaseSession,
        });
        await applyContactBalanceChanges({
          userId: session.user.id,
          changes: transactions.map((transaction) => ({
            contactId: transaction.contactId,
            type: transaction.type,
            amount: transaction.amount,
            direction: 1,
          })),
          session: databaseSession,
        });
      });
    } finally {
      await databaseSession.endSession();
    }

    revalidateUserTransactionsCache(session.user.id);
    revalidateUserContactsCache(
      session.user.id,
      ...Array.from(
        new Set(contactIds.filter(Boolean)),
      ).map(String),
    );

    return successResponse<KhatabookImportResponseData>(
      { importedCount: validation.data.records.length },
      "Transactions imported successfully.",
      201,
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to import Khatabook transactions.",
      400,
    );
  }
}
