import { promises as fs } from "fs";
import path from "path";

const uploadsRoot = path.resolve(process.cwd(), "uploads");

export const deleteUploadedFileByUrl = async (fileUrl?: string | null) => {
  if (!fileUrl) {
    return;
  }

  const cleaned = fileUrl.replace(/^\/+/, "");
  const absolutePath = path.resolve(process.cwd(), cleaned);

  if (!absolutePath.startsWith(uploadsRoot)) {
    return;
  }

  try {
    await fs.unlink(absolutePath);
  } catch {
    return;
  }
};

export const deleteUploadedFilesByUrls = async (
  fileUrls?: Array<string | null | undefined>,
) => {
  if (!Array.isArray(fileUrls) || !fileUrls.length) {
    return;
  }

  await Promise.all(
    fileUrls.map((fileUrl) => deleteUploadedFileByUrl(fileUrl)),
  );
};
