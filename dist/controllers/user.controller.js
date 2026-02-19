"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUserController = exports.updateUserController = exports.createUserController = exports.getUsersController = void 0;
const user_service_1 = require("../services/user.service");
const normalizeRole = (role) => {
    if (typeof role !== "string") {
        return null;
    }
    const normalized = role.trim().toLowerCase();
    if (["admin", "administrator"].includes(normalized)) {
        return "admin";
    }
    if (["manager", "meneger", "menejer"].includes(normalized)) {
        return "manager";
    }
    if (["boss", "boshliq"].includes(normalized)) {
        return "boss";
    }
    if (["worker", "ishchi", "user", "foydalanuvchi"].includes(normalized)) {
        return "worker";
    }
    return null;
};
const getUsersController = async (_req, res) => {
    const users = await (0, user_service_1.getUsersService)();
    return res.status(200).json(users);
};
exports.getUsersController = getUsersController;
const createUserController = async (req, res) => {
    const { fullName, password, role, email, status, phone, workPlace } = req.body;
    const normalizedRole = normalizeRole(role);
    if (!fullName || !email || !phone || !normalizedRole) {
        return res.status(400).json({ message: "Majburiy maydonlar to‘liq emas" });
    }
    try {
        const user = await (0, user_service_1.createUserService)({
            fullName,
            password,
            role: normalizedRole,
            email,
            status,
            phone,
            ...(typeof workPlace === "string" ? { workPlace } : {}),
        });
        return res.status(201).json(user);
    }
    catch (error) {
        const message = error.message;
        const statusCode = message.includes("allaqachon mavjud") ? 409 : 400;
        return res.status(statusCode).json({ message });
    }
};
exports.createUserController = createUserController;
const updateUserController = async (req, res) => {
    const userId = Number(req.params.id);
    if (Number.isNaN(userId)) {
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    const { role } = req.body;
    const normalizedRole = typeof role === "undefined" ? undefined : normalizeRole(role);
    if (typeof role !== "undefined" && !normalizedRole) {
        return res.status(400).json({
            message: "role admin, manager, boss, worker (yoki Administrator, Meneger, Boshliq, Ishchi) bo‘lishi kerak",
        });
    }
    try {
        const user = await (0, user_service_1.updateUserService)(userId, {
            ...req.body,
            ...(normalizedRole ? { role: normalizedRole } : {}),
        });
        return res.status(200).json(user);
    }
    catch (error) {
        const message = error.message;
        const statusCode = message === "User not found"
            ? 404
            : message.includes("allaqachon mavjud")
                ? 409
                : 400;
        return res.status(statusCode).json({ message });
    }
};
exports.updateUserController = updateUserController;
const deleteUserController = async (req, res) => {
    const userId = Number(req.params.id);
    if (Number.isNaN(userId)) {
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    try {
        const user = await (0, user_service_1.deleteUserService)(userId);
        return res.status(200).json({ message: "User o‘chirildi", user });
    }
    catch (error) {
        const message = error.message;
        return res.status(404).json({ message });
    }
};
exports.deleteUserController = deleteUserController;
//# sourceMappingURL=user.controller.js.map