import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { TransactionModel } from "@/db/schemas";
import {
  revalidateUserCustomersCache,
  revalidateUserTransactionsCache,
} from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { findOrCreateCustomerForUser } from "@/lib/customers.server";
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

    await dbConnect();

    const customerIds = await Promise.all(
      validation.data.records.map((record) =>
        findOrCreateCustomerForUser({
          userId: session.user.id,
          name: record.name,
        }),
      ),
    );

    await TransactionModel.insertMany(
      validation.data.records.map((record, index) => ({
        userId: session.user.id,
        shopId: null,
        scope: "personal",
        type: mapKhatabookTypeToTransactionType(record.type),
        category: "other",
        amount: record.amount,
        date: new Date(`${record.date}T12:00:00`),
        note: record.note?.trim() || "",
        customerId: customerIds[index],
        billImageUrl: null,
      })),
    );

    revalidateUserTransactionsCache(session.user.id);
    revalidateUserCustomersCache(
      session.user.id,
      ...customerIds.map((customerId) => String(customerId ?? "")),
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
