import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel, TransactionModel } from "@/db/schemas";
import {
  revalidateUserCustomersCache,
  revalidateUserTransactionsCache,
} from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { findOrCreateCustomerForUser } from "@/lib/customers.server";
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
  invalidCustomerPhone: "Enter a valid 10-digit phone number.",
  requiredShop: "Choose a shop for shop transactions.",
  requiredCustomerName: "Add a name when a phone number is provided.",
  maxCustomerName: "Name is too long.",
  maxNote: "Notes are too long.",
  invalidBillImageUrl: "Upload a valid bill image.",
};

const transactionSchema = createTransactionSchema(
  (key) => transactionServerMessages[key] ?? key,
);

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

    await dbConnect();

    if (validation.data.scope === "shop") {
      const shopExists = await ShopModel.exists({
        _id: validation.data.shopId,
        ownerId: session.user.id,
      });

      if (!shopExists) {
        return errorResponse("The selected shop could not be found.", 404, {
          fieldErrors: {
            shopId: ["Choose one of your saved shops."],
          },
        });
      }
    }

    const customerId = await findOrCreateCustomerForUser({
      userId: session.user.id,
      customerId: validation.data.customerId,
      name: validation.data.customerName,
      phone: validation.data.customerPhone,
    });
    const note = validation.data.note?.trim();
    const billImageUrl = validation.data.billImageUrl?.trim();

    const transaction = await TransactionModel.create({
      userId: session.user.id,
      shopId:
        validation.data.scope === "shop"
          ? validation.data.shopId?.trim()
          : null,
      scope: validation.data.scope,
      type: validation.data.type,
      category: validation.data.category,
      amount: validation.data.amount,
      date: new Date(`${validation.data.date}T12:00:00`),
      note: note || null,
      billImageUrl: billImageUrl || null,
      customerId,
    });

    revalidateUserTransactionsCache(session.user.id);
    revalidateUserCustomersCache(session.user.id, String(customerId ?? ""));

    return successResponse<CreateTransactionResponseData>(
      {
        transactionId: String(transaction._id),
        customerId: customerId ? String(customerId) : null,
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
