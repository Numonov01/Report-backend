import fs from "fs";
import multer from "multer";
import path from "path";

const avatarDir = path.resolve(process.cwd(), "uploads", "avatars");
const instrumentDir = path.resolve(process.cwd(), "uploads", "instruments");
fs.mkdirSync(avatarDir, { recursive: true });
fs.mkdirSync(instrumentDir, { recursive: true });

const createStorage = (destinationDir: string) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || "").toLowerCase();
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, uniqueName);
    },
  });

const avatarStorage = createStorage(avatarDir);
const instrumentStorage = createStorage(instrumentDir);

const allowedMimeTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

export const avatarUpload = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      cb(new Error("Faqat rasm yuklash mumkin (jpeg, jpg, png, gif, webp)"));
      return;
    }

    cb(null, true);
  },
});

export const instrumentUpload = multer({
  storage: instrumentStorage,
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      cb(new Error("Faqat rasm yuklash mumkin (jpeg, jpg, png, gif, webp)"));
      return;
    }

    cb(null, true);
  },
});
