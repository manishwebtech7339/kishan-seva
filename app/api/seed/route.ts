import { dbConnect } from "@/db";
import { TransactionModel } from "@/db/schemas";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await dbConnect();

    const result = await TransactionModel.deleteMany({
      userId: "6a0f5923d1ade6e09c660b98",
    });

    return NextResponse.json({
      success: true,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Failed to delete transactions:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete transactions",
      },
      { status: 500 }
    );
  }
}