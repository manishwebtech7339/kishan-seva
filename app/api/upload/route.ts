import { NextRequest } from "next/server";

import { checkSession } from "@/db/helper";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import type { UploadResponseData } from "@/lib/types";

export async function POST(request: NextRequest) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const imageKitPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!imageKitPrivateKey) {
    return errorResponse("ImageKit is not configured", 500);
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "/kishan-seva");

  if (!(file instanceof File)) {
    return errorResponse("Image file is required", 400);
  }

  const uploadData = new FormData();
  uploadData.append(
    "file",
    new Blob([await file.arrayBuffer()], { type: file.type }),
    file.name,
  );
  uploadData.append("fileName", `${Date.now()}-${file.name}`);
  uploadData.append("folder", folder);
  uploadData.append("useUniqueFileName", "true");

  const uploadResponse = await fetch(
    "https://upload.imagekit.io/api/v1/files/upload",
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${imageKitPrivateKey}:`,
        ).toString("base64")}`,
      },
      body: uploadData,
    },
  );

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text();

    return errorResponse("Unable to upload image", uploadResponse.status, {
      details: errorText,
    });
  }

  const uploadedFile = await uploadResponse.json();

  return successResponse<UploadResponseData>({
    url: uploadedFile.url,
    fileId: uploadedFile.fileId,
    thumbnailUrl: uploadedFile.thumbnailUrl,
  });
}
