import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { UserAddressModel } from "@/db/schemas";
import {
  buildAddressDetails,
  toAddressLocationValue,
} from "@/lib/address";
import { getAuth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { applyAuthResponseHeaders } from "@/lib/common/auth";
import type { AccountProfileResponseData } from "@/lib/types";

const optionalAddressTextSchema = z.string().trim().nullable().optional();

const accountProfileSchema = z.object({
  fullName: z.string().trim().min(2),
  address: z.string().trim().min(5),
  addressLatitude: z.number().min(-90).max(90).nullable().optional(),
  addressLongitude: z.number().min(-180).max(180).nullable().optional(),
  addressPlaceId: z.string().trim().nullable().optional(),
  addressState: optionalAddressTextSchema,
  addressStateCode: optionalAddressTextSchema,
  addressDistrict: optionalAddressTextSchema,
  addressCity: optionalAddressTextSchema,
  addressPostalCode: optionalAddressTextSchema,
  addressCountry: optionalAddressTextSchema,
  addressCountryCode: optionalAddressTextSchema,
  addressLocality: optionalAddressTextSchema,
  addressSublocality: optionalAddressTextSchema,
});

export async function GET() {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  await dbConnect();
  const userAddress = await UserAddressModel.findOne({
    userId: session.user.id,
  })
    .select({ addressDetails: 1 })
    .lean();
  const addressValue = toAddressLocationValue({
    ...userAddress?.addressDetails,
    address: session.user.address ?? null,
    placeId: session.user.addressPlaceId ?? null,
    latitude: session.user.addressLatitude ?? null,
    longitude: session.user.addressLongitude ?? null,
  });

  return successResponse<AccountProfileResponseData>({
    profile: {
      fullName: session.user.name ?? "",
      address: addressValue.address,
      phone: session.user.phone,
      addressLatitude: addressValue.latitude,
      addressLongitude: addressValue.longitude,
      addressPlaceId: addressValue.placeId,
      addressState: addressValue.state,
      addressStateCode: addressValue.stateCode,
      addressDistrict: addressValue.district,
      addressCity: addressValue.city,
      addressPostalCode: addressValue.postalCode,
      addressCountry: addressValue.country,
      addressCountryCode: addressValue.countryCode,
      addressLocality: addressValue.locality,
      addressSublocality: addressValue.sublocality,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const body = accountProfileSchema.parse(await request.json());
    await dbConnect();
    const auth = await getAuth();
    const result = await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: body.fullName,
      },
      returnHeaders: true,
    });

    if (!result.response.status) {
      return errorResponse("Unable to save profile", 400);
    }

    await UserAddressModel.findOneAndUpdate(
      {
        userId: session.user.id,
      },
      {
        $set: {
          addressDetails: buildAddressDetails({
            address: body.address,
            latitude: body.addressLatitude ?? null,
            longitude: body.addressLongitude ?? null,
            placeId: body.addressPlaceId ?? null,
            state: body.addressState ?? null,
            stateCode: body.addressStateCode ?? null,
            district: body.addressDistrict ?? null,
            city: body.addressCity ?? null,
            postalCode: body.addressPostalCode ?? null,
            country: body.addressCountry ?? null,
            countryCode: body.addressCountryCode ?? null,
            locality: body.addressLocality ?? null,
            sublocality: body.addressSublocality ?? null,
          }),
        },
      },
      {
        upsert: true,
      },
    );

    const response = successResponse();
    applyAuthResponseHeaders(result.headers, response);

    return response;
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save profile",
      400,
    );
  }
}

export const PUT = POST;
