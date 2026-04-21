import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v3";

import { getAuth } from "@/lib/auth";

const farmerProfileSchema = z.object({
  fullName: z.string().trim().min(2),
  location: z.string().trim().min(5),
  primaryCrops: z.array(z.string()).min(1),
});

async function getFarmerSession(request: NextRequest) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return null;
  }

  if (session.user.role !== "farmer") {
    throw new Error("Only farmer accounts can access this route");
  }

  return session;
}

export async function GET(request: NextRequest) {
  const session = await getFarmerSession(request);

  if (!session) {
    return NextResponse.json(
      {
        message: "Unauthorized",
      },
      { status: 401 },
    );
  }

  return NextResponse.json({
    profile: {
      fullName: session.user.name ?? "",
      location: session.user.location ?? "",
      primaryCrops: session.user.primaryCrops ?? [],
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth();
    const session = await getFarmerSession(request);

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    const body = farmerProfileSchema.parse(await request.json());
    await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: body.fullName,
        location: body.location,
        primaryCrops: body.primaryCrops,
        profileCompleted: true,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to save profile",
      },
      {
        status: 400,
      },
    );
  }
}

export const PUT = POST;
