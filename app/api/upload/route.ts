import ImageKit, { APIError } from "@imagekit/nodejs";
import { NextRequest } from "next/server";

import { checkSession } from "@/db/helper";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import type { UploadResponseData } from "@/lib/types";

function getImageKitClient() {
  const imageKitPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!imageKitPrivateKey) {
    return null;
  }

  return new ImageKit({
    privateKey: imageKitPrivateKey,
  });
}

export async function POST(request: NextRequest) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const imageKitClient = getImageKitClient();

  if (!imageKitClient) {
    return errorResponse("ImageKit is not configured", 500);
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "/kishan-seva");

  if (!(file instanceof File)) {
    return errorResponse("Image file is required", 400);
  }

  try {
    const uploadedFile = await imageKitClient.files.upload({
      file,
      fileName: `${Date.now()}-${file.name}`,
      folder,
      useUniqueFileName: true,
    });

    if (!uploadedFile.url) {
      return errorResponse("ImageKit did not return a file URL", 502);
    }

    return successResponse<UploadResponseData>({
      url: uploadedFile.url,
      fileId: uploadedFile.fileId,
      thumbnailUrl: uploadedFile.thumbnailUrl,
    });
  } catch (error) {
    if (error instanceof APIError) {
      return errorResponse("Unable to upload image", error.status ?? 500, {
        details: error.message,
      });
    }

    return errorResponse(
      error instanceof Error ? error.message : "Unable to upload image",
      500,
    );
  }
}
