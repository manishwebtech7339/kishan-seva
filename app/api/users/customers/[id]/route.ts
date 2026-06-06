import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { CustomerModel, TransactionModel } from "@/db/schemas";
import {
  revalidateUserCustomersCache,
  revalidateUserTransactionsCache,
} from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { mapCustomer } from "@/lib/customers.server";
import type { CustomerResponseData } from "@/lib/types";

const customerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/)
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id } = await context.params;

  if (!Types.ObjectId.isValid(id)) {
    return errorResponse("Customer not found", 404);
  }

  await dbConnect();

  const customer = await CustomerModel.findOne({
    _id: id,
    userId: session.user.id,
  }).lean();

  if (!customer) {
    return errorResponse("Customer not found", 404);
  }

  return successResponse<CustomerResponseData>({
    customer: mapCustomer(customer),
  });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await context.params;

    if (!Types.ObjectId.isValid(id)) {
      return errorResponse("Customer not found", 404);
    }

    const validation = customerSchema.safeParse(await request.json());

    if (!validation.success) {
      return errorResponse("Please correct the highlighted fields.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    await dbConnect();

    const phone = validation.data.phone?.trim() || null;

    if (phone) {
      const duplicateCustomer = await CustomerModel.exists({
        _id: { $ne: id },
        userId: session.user.id,
        phone,
      });

      if (duplicateCustomer) {
        return errorResponse("A customer with this phone already exists.", 409, {
          fieldErrors: {
            phone: ["A customer with this phone already exists."],
          },
        });
      }
    }

    const customer = await CustomerModel.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!customer) {
      return errorResponse("Customer not found", 404);
    }

    customer.name = validation.data.name.trim();
    customer.phone = phone;
    customer.notes = validation.data.notes?.trim() || null;
    await customer.save();

    revalidateUserCustomersCache(session.user.id, id);
    revalidateUserTransactionsCache(session.user.id);

    return successResponse<CustomerResponseData>({
      customer: mapCustomer(customer.toObject()),
    });
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to update customer",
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
      return errorResponse("Customer not found", 404);
    }

    await dbConnect();

    const customer = await CustomerModel.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!customer) {
      return errorResponse("Customer not found", 404);
    }

    const linkedTransactions = await TransactionModel.exists({
      userId: session.user.id,
      customerId: customer._id,
    });

    if (linkedTransactions) {
      return errorResponse(
        "This customer has transactions and cannot be deleted.",
        409,
      );
    }

    await customer.deleteOne();

    revalidateUserCustomersCache(session.user.id, id);

    return successResponse(null, "Customer deleted successfully.");
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to delete customer",
      400,
    );
  }
}
