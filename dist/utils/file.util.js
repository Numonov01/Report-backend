"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUploadedFileByUrl = void 0;
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const uploadsRoot = path_1.default.resolve(process.cwd(), "uploads");
const deleteUploadedFileByUrl = async (fileUrl) => {
    if (!fileUrl) {
        return;
    }
    const cleaned = fileUrl.replace(/^\/+/, "");
    const absolutePath = path_1.default.resolve(process.cwd(), cleaned);
    if (!absolutePath.startsWith(uploadsRoot)) {
        return;
    }
    try {
        await fs_1.promises.unlink(absolutePath);
    }
    catch {
        return;
    }
};
exports.deleteUploadedFileByUrl = deleteUploadedFileByUrl;
//# sourceMappingURL=file.util.js.map