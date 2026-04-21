import imageCompression from "browser-image-compression";

export const compressImage = async (
  file: File,
  opt?: {
    maxSizeMB: number;
    maxWidthOrHeight: number;
    useWebWorker: boolean;
  },
): Promise<File> => {
  const options = opt ?? {
    maxSizeMB: 1, // 👈 target ~1MB
    maxWidthOrHeight: 1920,
    useWebWorker: true,
  };
  try {
    const compressedFile = await imageCompression(file, options);
    return compressedFile;
  } catch (err) {
    console.error("Compression error:", err);
    return file; // fallback
  }
};