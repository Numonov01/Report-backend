"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMyAvatarController = exports.uploadMyAvatarController = exports.changeMyPasswordController = exports.updateMyAccountController = exports.getMyAccountController = void 0;
const user_service_1 = require("../services/user.service");
const file_util_1 = require("../utils/file.util");
const getMyAccountController = async (req, res) => {
    const account = await (0, user_service_1.getMyAccountService)(req.user.userId);
    return res.status(200).json(account);
};
exports.getMyAccountController = getMyAccountController;
const updateMyAccountController = async (req, res) => {
    const { fullName, email, phone, workPlace, about } = req.body;
    try {
        const currentAccount = await (0, user_service_1.getMyAccountService)(req.user.userId);
        const account = await (0, user_service_1.updateMyAccountService)(req.user.userId, {
            fullName: typeof fullName === "string" && fullName.trim()
                ? fullName
                : currentAccount.fullName,
            email: typeof email === "string" && email.trim()
                ? email
                : currentAccount.email,
            phone: typeof phone === "string" && phone.trim()
                ? phone
                : currentAccount.phone,
            ...(typeof workPlace === "string" ? { workPlace } : {}),
            ...(typeof about === "string" ? { about } : {}),
        });
        if (req.file) {
            const avatarUrl = `/uploads/avatars/${req.file.filename}`;
            const avatarResult = await (0, user_service_1.setMyAvatarService)(req.user.userId, avatarUrl);
            await (0, file_util_1.deleteUploadedFileByUrl)(avatarResult.previousAvatarUrl);
            return res.status(200).json({
                ...avatarResult.user,
            });
        }
        return res.status(200).json(account);
    }
    catch (error) {
        if (req.file) {
            await (0, file_util_1.deleteUploadedFileByUrl)(`/uploads/avatars/${req.file.filename}`);
        }
        const message = error.message;
        const statusCode = message.includes("allaqachon mavjud") ? 409 : 400;
        return res.status(statusCode).json({ message });
    }
};
exports.updateMyAccountController = updateMyAccountController;
const changeMyPasswordController = async (req, res) => {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword || !confirmPassword) {
        return res
            .status(400)
            .json({ message: "Barcha parol maydonlari majburiy" });
    }
    if (newPassword !== confirmPassword) {
        return res
            .status(400)
            .json({ message: "Yangi parol tasdiqlash bilan mos emas" });
    }
    if (newPassword.length < 6) {
        return res
            .status(400)
            .json({ message: "Yangi parol kamida 6 ta belgidan iborat bo‘lsin" });
    }
    try {
        await (0, user_service_1.changeMyPasswordService)(req.user.userId, currentPassword, newPassword);
        return res.status(200).json({ message: "Parol muvaffaqiyatli yangilandi" });
    }
    catch (error) {
        const message = error.message;
        const statusCode = message === "Current password is incorrect" ? 400 : 404;
        return res.status(statusCode).json({ message });
    }
};
exports.changeMyPasswordController = changeMyPasswordController;
const uploadMyAvatarController = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: "Rasm fayl yuborilmadi" });
    }
    try {
        const avatarUrl = `/uploads/avatars/${req.file.filename}`;
        const result = await (0, user_service_1.setMyAvatarService)(req.user.userId, avatarUrl);
        await (0, file_util_1.deleteUploadedFileByUrl)(result.previousAvatarUrl);
        return res.status(200).json({
            message: "Avatar yangilandi",
            avatarUrl,
            user: result.user,
        });
    }
    catch (error) {
        await (0, file_util_1.deleteUploadedFileByUrl)(`/uploads/avatars/${req.file.filename}`);
        return res.status(400).json({ message: error.message });
    }
};
exports.uploadMyAvatarController = uploadMyAvatarController;
const deleteMyAvatarController = async (req, res) => {
    try {
        const result = await (0, user_service_1.deleteMyAvatarService)(req.user.userId);
        await (0, file_util_1.deleteUploadedFileByUrl)(result.previousAvatarUrl);
        return res.status(200).json({
            message: "Avatar o‘chirildi",
            user: result.user,
        });
    }
    catch (error) {
        return res.status(400).json({ message: error.message });
    }
};
exports.deleteMyAvatarController = deleteMyAvatarController;
//# sourceMappingURL=account.controller.js.map