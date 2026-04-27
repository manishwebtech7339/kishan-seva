import { compressImage } from "@/lib/compressImage";
import type { UploadApiResponse } from "@/lib/types";

type UploadImageFilesOptions = {
  folder: string;
  uploadFailedMessage: string;
};

async function uploadSingleImage(
  file: File,
  { folder, uploadFailedMessage }: UploadImageFilesOptions,
) {
  const compressedFile = await compressImage(file, {
    maxWidthOrHeight: 1280,
    maxSizeMB: 1,
    useWebWorker: true,
  });

  const formData = new FormData();
  formData.append("file", compressedFile, compressedFile.name);
  formData.append("folder", folder);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = (await response.json().catch(() => null)) as
    | UploadApiResponse
    | null;

  if (!response.ok || !data?.success || !data.data.url) {
    throw new Error(data?.message || uploadFailedMessage);
  }

  return data.data.url;
}

export async function uploadImageFile(
  file: File,
  options: UploadImageFilesOptions,
) {
  return uploadSingleImage(file, options);
}

export async function uploadImageFiles(
  files: File[],
  options: UploadImageFilesOptions,
) {
  const uploadedUrls: string[] = [];

  for (const file of files) {
    uploadedUrls.push(await uploadSingleImage(file, options));
  }

  return uploadedUrls;
}
