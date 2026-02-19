"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteMyAvatarService = exports.setMyAvatarService = exports.changeMyPasswordService = exports.updateMyAccountService = exports.getMyAccountService = exports.deleteUserService = exports.updateUserService = exports.createUserService = exports.getUsersService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const json_db_1 = require("../utils/json-db");
const sanitizeUser = (user) => user;
const getUserIndexOrThrow = (userId, users) => {
    const userIndex = users.findIndex((user) => user.id === userId);
    if (userIndex === -1) {
        throw new Error("User not found");
    }
    return userIndex;
};
const getUsersService = async () => {
    const db = await (0, json_db_1.readDb)();
    return [...db.users]
        .sort((first, second) => new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime())
        .map(({ password, ...user }) => sanitizeUser(user));
};
exports.getUsersService = getUsersService;
const createUserService = async (data) => {
    const db = await (0, json_db_1.readDb)();
    const emailExists = db.users.some((user) => user.email === data.email);
    const phoneExists = db.users.some((user) => user.phone === data.phone);
    if (emailExists && phoneExists) {
        throw new Error("Email va telefon allaqachon mavjud");
    }
    if (emailExists) {
        throw new Error("Email allaqachon mavjud");
    }
    if (phoneExists) {
        throw new Error("Telefon allaqachon mavjud");
    }
    const initialPassword = typeof data.password === "string" && data.password.trim().length > 0
        ? data.password
        : data.role;
    const hashedPassword = await bcrypt_1.default.hash(initialPassword, 10);
    const nextId = db.users.length
        ? Math.max(...db.users.map((user) => user.id)) + 1
        : 1;
    const user = {
        id: nextId,
        fullName: data.fullName,
        password: hashedPassword,
        role: data.role,
        email: data.email,
        status: typeof data.status === "boolean" ? data.status : true,
        phone: data.phone,
        workPlace: typeof data.workPlace === "string" ? data.workPlace : "",
        about: "",
        avatarUrl: null,
        createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    await (0, json_db_1.writeDb)(db);
    const { password, ...sanitized } = user;
    return sanitizeUser(sanitized);
};
exports.createUserService = createUserService;
const updateUserService = async (id, data) => {
    const db = await (0, json_db_1.readDb)();
    const userIndex = getUserIndexOrThrow(id, db.users);
    const current = db.users[userIndex];
    if (data.email && data.email !== current.email) {
        const emailExists = db.users.some((user) => user.id !== id && user.email === data.email);
        if (emailExists) {
            throw new Error("Email allaqachon mavjud");
        }
    }
    if (data.phone && data.phone !== current.phone) {
        const phoneExists = db.users.some((user) => user.id !== id && user.phone === data.phone);
        if (phoneExists) {
            throw new Error("Telefon allaqachon mavjud");
        }
    }
    const nextPassword = data.password
        ? await bcrypt_1.default.hash(data.password, 10)
        : current.password;
    db.users[userIndex] = {
        ...current,
        fullName: data.fullName ?? current.fullName,
        password: nextPassword,
        role: data.role ?? current.role,
        email: data.email ?? current.email,
        status: typeof data.status === "boolean" ? data.status : current.status,
        phone: data.phone ?? current.phone,
        workPlace: typeof data.workPlace === "string" ? data.workPlace : current.workPlace,
        about: typeof data.about === "string" ? data.about : current.about,
        avatarUrl: typeof data.avatarUrl === "undefined"
            ? current.avatarUrl
            : data.avatarUrl,
    };
    await (0, json_db_1.writeDb)(db);
    const { password, ...sanitized } = db.users[userIndex];
    return sanitizeUser(sanitized);
};
exports.updateUserService = updateUserService;
const deleteUserService = async (id) => {
    const db = await (0, json_db_1.readDb)();
    const userIndex = getUserIndexOrThrow(id, db.users);
    const [deletedUser] = db.users.splice(userIndex, 1);
    db.reports = db.reports.filter((report) => report.userId !== id);
    await (0, json_db_1.writeDb)(db);
    const { password, ...sanitized } = deletedUser;
    return sanitizeUser(sanitized);
};
exports.deleteUserService = deleteUserService;
const getMyAccountService = async (userId) => {
    const db = await (0, json_db_1.readDb)();
    const userIndex = getUserIndexOrThrow(userId, db.users);
    const { password, ...sanitized } = db.users[userIndex];
    return sanitizeUser(sanitized);
};
exports.getMyAccountService = getMyAccountService;
const updateMyAccountService = async (userId, data) => {
    return (0, exports.updateUserService)(userId, data);
};
exports.updateMyAccountService = updateMyAccountService;
const changeMyPasswordService = async (userId, currentPassword, newPassword) => {
    const db = await (0, json_db_1.readDb)();
    const userIndex = getUserIndexOrThrow(userId, db.users);
    const user = db.users[userIndex];
    const passwordMatch = await bcrypt_1.default.compare(currentPassword, user.password);
    if (!passwordMatch) {
        throw new Error("Current password is incorrect");
    }
    db.users[userIndex] = {
        ...user,
        password: await bcrypt_1.default.hash(newPassword, 10),
    };
    await (0, json_db_1.writeDb)(db);
};
exports.changeMyPasswordService = changeMyPasswordService;
const setMyAvatarService = async (userId, avatarUrl) => {
    const db = await (0, json_db_1.readDb)();
    const userIndex = getUserIndexOrThrow(userId, db.users);
    const current = db.users[userIndex];
    const previousAvatarUrl = current.avatarUrl;
    db.users[userIndex] = {
        ...current,
        avatarUrl,
    };
    await (0, json_db_1.writeDb)(db);
    const { password, ...sanitized } = db.users[userIndex];
    return {
        user: sanitizeUser(sanitized),
        previousAvatarUrl,
    };
};
exports.setMyAvatarService = setMyAvatarService;
const deleteMyAvatarService = async (userId) => {
    const db = await (0, json_db_1.readDb)();
    const userIndex = getUserIndexOrThrow(userId, db.users);
    const current = db.users[userIndex];
    const previousAvatarUrl = current.avatarUrl;
    db.users[userIndex] = {
        ...current,
        avatarUrl: null,
    };
    await (0, json_db_1.writeDb)(db);
    const { password, ...sanitized } = db.users[userIndex];
    return {
        user: sanitizeUser(sanitized),
        previousAvatarUrl,
    };
};
exports.deleteMyAvatarService = deleteMyAvatarService;
//# sourceMappingURL=user.service.js.map