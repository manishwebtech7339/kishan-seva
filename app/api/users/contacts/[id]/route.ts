import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ContactModel, TransactionModel } from "@/db/schemas";
import {
  revalidateUserContactsCache,
  revalidateUserTransactionsCache,
} from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { mapContact } from "@/lib/contacts.server";
import type { ContactResponseData } from "@/lib/types";

const contactSchema = z.object({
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
    return errorResponse("Contact not found", 404);
  }

  await dbConnect();

  const contact = await ContactModel.findOne({
    _id: id,
    userId: session.user.id,
  }).lean();

  if (!contact) {
    return errorResponse("Contact not found", 404);
  }

  return successResponse<ContactResponseData>({
    contact: mapContact(contact),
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
      return errorResponse("Contact not found", 404);
    }

    const validation = contactSchema.safeParse(await request.json());

    if (!validation.success) {
      return errorResponse("Please correct the highlighted fields.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    await dbConnect();

    const phone = validation.data.phone?.trim() || null;

    if (phone) {
      const duplicateContact = await ContactModel.exists({
        _id: { $ne: id },
        userId: session.user.id,
        phone,
      });

      if (duplicateContact) {
        return errorResponse("A contact with this phone already exists.", 409, {
          fieldErrors: {
            phone: ["A contact with this phone already exists."],
          },
        });
      }
    }

    const contact = await ContactModel.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!contact) {
      return errorResponse("Contact not found", 404);
    }

    contact.name = validation.data.name.trim();
    contact.phone = phone;
    contact.notes = validation.data.notes?.trim() || null;
    await contact.save();

    revalidateUserContactsCache(session.user.id, id);
    revalidateUserTransactionsCache(session.user.id);

    return successResponse<ContactResponseData>({
      contact: mapContact(contact.toObject()),
    });
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to update contact",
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
      return errorResponse("Contact not found", 404);
    }

    await dbConnect();

    const contact = await ContactModel.findOne({
      _id: id,
      userId: session.user.id,
    });

    if (!contact) {
      return errorResponse("Contact not found", 404);
    }

    const linkedTransactions = await TransactionModel.exists({
      userId: session.user.id,
      contactId: contact._id,
    });

    if (linkedTransactions) {
      return errorResponse(
        "This contact has transactions and cannot be deleted.",
        409,
      );
    }

    await contact.deleteOne();

    revalidateUserContactsCache(session.user.id, id);

    return successResponse(null, "Contact deleted successfully.");
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to delete contact",
      400,
    );
  }
}
