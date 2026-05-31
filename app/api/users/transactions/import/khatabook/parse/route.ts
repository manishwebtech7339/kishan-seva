import { NextRequest } from "next/server";

import { checkSession } from "@/db/helper";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  parseKhatabookPdf,
  type KhatabookPreviewRecord,
} from "@/lib/khatabook-import";

const maxPdfSize = 8 * 1024 * 1024;

export type KhatabookParseResponseData = {
  records: KhatabookPreviewRecord[];
};

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return errorResponse("Upload a PDF file.", 400);
    }

    const fileName = file.name.toLowerCase();
    const isPdf =
      file.type === "application/pdf" || fileName.endsWith(".pdf");

    if (!isPdf) {
      return errorResponse("Only PDF files are supported.", 400);
    }

    if (file.size <= 0 || file.size > maxPdfSize) {
      return errorResponse("Upload a PDF up to 8 MB.", 400);
    }

    const arrayBuffer = await file.arrayBuffer();
    const records = await parseKhatabookPdf(Buffer.from(arrayBuffer));

    if (records.length === 0) {
      return errorResponse("No Khatabook transactions were found.", 422);
    }

    return successResponse<KhatabookParseResponseData>(
      { records },
      "Transactions extracted successfully.",
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to extract Khatabook transactions.",
      400,
    );
  }
}
