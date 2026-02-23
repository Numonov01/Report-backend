"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.instrumentUpload = exports.avatarUpload = void 0;
const fs_1 = __importDefault(require("fs"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const avatarDir = path_1.default.resolve(process.cwd(), "uploads", "avatars");
const instrumentDir = path_1.default.resolve(process.cwd(), "uploads", "instruments");
fs_1.default.mkdirSync(avatarDir, { recursive: true });
fs_1.default.mkdirSync(instrumentDir, { recursive: true });
const createStorage = (destinationDir) => multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, destinationDir);
    },
    filename: (_req, file, cb) => {
        const ext = path_1.default.extname(file.originalname || "").toLowerCase();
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
exports.avatarUpload = (0, multer_1.default)({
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
exports.instrumentUpload = (0, multer_1.default)({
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
//# sourceMappingURL=upload.middleware.js.map