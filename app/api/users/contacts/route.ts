import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ContactModel } from "@/db/schemas";
import { revalidateUserContactsCache } from "@/lib/cache-tags";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { mapContact } from "@/lib/contacts.server";
import type {
  ContactResponseData,
  ContactsResponseData,
} from "@/lib/types";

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

  const contacts = await ContactModel.find(query)
    .sort({ name: 1, updatedAt: -1 })
    .limit(25)
    .lean();

  return successResponse<ContactsResponseData>({
    contacts: contacts.map(mapContact),
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const validation = contactSchema.safeParse(await request.json());

    if (!validation.success) {
      return errorResponse("Please correct the highlighted fields.", 400, {
        fieldErrors: validation.error.flatten().fieldErrors,
      });
    }

    await dbConnect();

    const phone = validation.data.phone?.trim() || null;
    const notes = validation.data.notes?.trim() || null;
    const contact = phone
      ? await ContactModel.findOneAndUpdate(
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
      : await ContactModel.create({
          userId: session.user.id,
          name: validation.data.name.trim(),
          phone: null,
          notes,
        });

    revalidateUserContactsCache(session.user.id, String(contact._id));

    return successResponse<ContactResponseData>(
      {
        contact: mapContact(contact.toObject()),
      },
      "Contact saved successfully.",
      201,
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save contact",
      400,
    );
  }
}
