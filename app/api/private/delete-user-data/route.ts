import { NextRequest } from "next/server";
import { Types } from "mongoose";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import {
  BetterAuthUserModel,
  ContactModel,
  NotificationDeviceModel,
  ProductModel,
  ShopModel,
  TransactionModel,
  UserAddressModel,
} from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";

// Private maintenance endpoint for Postman-only user cleanup.
// DELETE /api/private/delete-user-data
// Body: { "userId": "..." }
// Remove or comment out this route after the one-off cleanup is complete.

const deleteUserDataSchema = z.object({
  userId: z.string().trim().min(1),
});

type DeleteResultSummary = {
  accounts: number;
  contacts: number;
  notificationDevices: number;
  products: number;
  sessions: number;
  shops: number;
  transactions: number;
  userAddresses: number;
  users: number;
  verifications: number;
};

function createAuthUserDeleteFilter(userId: string) {
  const filters: Array<Record<string, unknown>> = [{ id: userId }];

  if (Types.ObjectId.isValid(userId)) {
    filters.push({ _id: new Types.ObjectId(userId) });
  }

  return filters.length === 1 ? filters[0] : { $or: filters };
}

function getDeletedCount(result: { deletedCount?: number | null }) {
  return result.deletedCount ?? 0;
}

export async function DELETE(request: NextRequest) {
  try {
    return errorResponse("Database connection is not ready.", 500);
    const body = deleteUserDataSchema.parse(await request.json());
    const userId = body.userId;

    const mongoose = await dbConnect();
    const database = mongoose.connection.db;


    if (!database) {
      return errorResponse("Database connection is not ready.", 500);
    }

    const userShopIds = await ShopModel.find({ ownerId: userId })
      .select({ _id: 1 })
      .lean<Array<{ _id: unknown }>>()
      .then((shops) => shops.map((shop) => String(shop._id)));
    const productFilters: Array<Record<string, unknown>> = [{ ownerId: userId }];

    if (userShopIds.length > 0) {
      productFilters.push({ shopId: { $in: userShopIds } });
    }

    const [
      products,
      transactions,
      contacts,
      notificationDevices,
      userAddresses,
      shops,
      sessions,
      accounts,
      verifications,
      users,
    ] = await Promise.all([
      ProductModel.deleteMany({ $or: productFilters }),
      TransactionModel.deleteMany({
        $or: [
          { userId },
          ...(userShopIds.length > 0 ? [{ shopId: { $in: userShopIds } }] : []),
        ],
      }),
      ContactModel.deleteMany({ userId }),
      NotificationDeviceModel.deleteMany({ userId }),
      UserAddressModel.deleteMany({ userId }),
      ShopModel.deleteMany({ ownerId: userId }),
      database.collection("session").deleteMany({ userId }),
      database.collection("account").deleteMany({ userId }),
      database.collection("verification").deleteMany({ value: userId }),
      BetterAuthUserModel.deleteMany(createAuthUserDeleteFilter(userId)),
    ]);

    const deleted: DeleteResultSummary = {
      accounts: getDeletedCount(accounts),
      contacts: getDeletedCount(contacts),
      notificationDevices: getDeletedCount(notificationDevices),
      products: getDeletedCount(products),
      sessions: getDeletedCount(sessions),
      shops: getDeletedCount(shops),
      transactions: getDeletedCount(transactions),
      userAddresses: getDeletedCount(userAddresses),
      users: getDeletedCount(users),
      verifications: getDeletedCount(verifications),
    };

    return successResponse(
      {
        userId,
        shopIds: userShopIds,
        deleted,
      },
      "User data deleted successfully.",
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse("Invalid request body.", 400, error.flatten());
    }

    return errorResponse(
      error instanceof Error ? error.message : "Unable to delete user data.",
      500,
    );
  }
}
