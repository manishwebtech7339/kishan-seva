import { NextRequest, NextResponse } from "next/server";

import { getAuth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json(
      {
        message: "Unauthorized",
      },
      { status: 401 },
    );
  }

  const imageKitPrivateKey = process.env.IMAGEKIT_PRIVATE_KEY;

  if (!imageKitPrivateKey) {
    return NextResponse.json(
      {
        message: "ImageKit is not configured",
      },
      { status: 500 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "/kishan-seva");

  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        message: "Image file is required",
      },
      { status: 400 },
    );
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

    return NextResponse.json(
      {
        message: "Unable to upload image",
        details: errorText,
      },
      { status: uploadResponse.status },
    );
  }

  const uploadedFile = await uploadResponse.json();

  return NextResponse.json({
    url: uploadedFile.url,
    fileId: uploadedFile.fileId,
    thumbnailUrl: uploadedFile.thumbnailUrl,
  });
}
