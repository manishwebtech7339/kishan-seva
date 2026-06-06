import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { CustomerModel } from "@/db/schemas";
import { revalidateUserCustomersCache } from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { mapCustomer } from "@/lib/customers.server";
import type {
  CustomerResponseData,
  CustomersResponseData,
} from "@/lib/types";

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

export async function GET(request: NextRequest) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const search = request.nextUrl.searchParams.get("search")?.trim() ?? "";
  const query =
    search.length > 0
      ? {
          userId: session.user.id,
          $or: [
            { name: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
          ],
        }
      : { userId: session.user.id };

  await dbConnect();

  const customers = await CustomerModel.find(query)
    .sort({ name: 1, updatedAt: -1 })
    .limit(25)
    .lean();

  return successResponse<CustomersResponseData>({
    customers: customers.map(mapCustomer),
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const validation = customerSchema.safeParse(await request.json());

    if (!validation.success) {
      return errorResponse("Please correct the highlighted fields.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    await dbConnect();

    const phone = validation.data.phone?.trim() || null;
    const notes = validation.data.notes?.trim() || null;
    const customer = phone
      ? await CustomerModel.findOneAndUpdate(
          {
            userId: session.user.id,
            phone,
          },
          {
            $setOnInsert: {
              userId: session.user.id,
              name: validation.data.name.trim(),
              phone,
              notes,
            },
          },
          {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true,
          },
        )
      : await CustomerModel.create({
          userId: session.user.id,
          name: validation.data.name.trim(),
          phone: null,
          notes,
        });

    revalidateUserCustomersCache(session.user.id, String(customer._id));

    return successResponse<CustomerResponseData>(
      {
        customer: mapCustomer(customer.toObject()),
      },
      "Customer saved successfully.",
      201,
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save customer",
      400,
    );
  }
}
