"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeDb = exports.readDb = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const DATA_DIR = path_1.default.resolve(process.cwd(), "data");
const DB_FILE = path_1.default.join(DATA_DIR, "db.json");
let initialized = false;
const createDefaultDb = async () => {
    const adminPassword = await bcrypt_1.default.hash("Admin123!", 10);
    const userPassword = await bcrypt_1.default.hash("User123!", 10);
    return {
        users: [
            {
                id: 1,
                fullName: "System Admin",
                password: adminPassword,
                role: "admin",
                email: "admin@gmail.com",
                status: true,
                phone: "+998900000001",
                workPlace: "",
                about: "",
                avatarUrl: null,
                createdAt: new Date().toISOString(),
            },
            {
                id: 2,
                fullName: "Simple User",
                password: userPassword,
                role: "worker",
                email: "user@gmail.com",
                status: true,
                phone: "+998900000002",
                workPlace: "",
                about: "",
                avatarUrl: null,
                createdAt: new Date().toISOString(),
            },
        ],
        reports: [],
        instruments: [],
    };
};
const toNumber = (value, fallback) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === "string") {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
            return parsed;
        }
    }
    return fallback;
};
const normalizeRole = (role) => {
    const normalized = String(role ?? "")
        .trim()
        .toLowerCase();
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
    return "worker";
};
const normalizeInstrumentStatus = (value) => {
    const normalized = String(value ?? "")
        .trim()
        .toLowerCase()
        .replace(/[’']/g, "")
        .replace(/\s+/g, " ");
    if (["new", "yangi", "active"].includes(normalized)) {
        return "new";
    }
    if (["old", "eski", "used"].includes(normalized)) {
        return "old";
    }
    if (["repair", "tamir", "tamir talab", "tamir kerak"].includes(normalized)) {
        return "repair";
    }
    if (["broken", "ishdan chiqqan", "nosoz", "inactive"].includes(normalized)) {
        return "broken";
    }
    return "new";
};
const normalizeInstrumentStatusCounts = (rawCounts, fallbackStatus, fallbackQuantity) => {
    const countsObject = typeof rawCounts === "object" && rawCounts !== null ? rawCounts : {};
    const counts = {
        new: Math.max(toNumber(countsObject.new, 0), 0),
        old: Math.max(toNumber(countsObject.old, 0), 0),
        repair: Math.max(toNumber(countsObject.repair, 0), 0),
        broken: Math.max(toNumber(countsObject.broken, 0), 0),
    };
    const hasAnyCount = Object.values(counts).some((value) => value > 0);
    if (hasAnyCount) {
        return counts;
    }
    return {
        new: fallbackStatus === "new" ? fallbackQuantity : 0,
        old: fallbackStatus === "old" ? fallbackQuantity : 0,
        repair: fallbackStatus === "repair" ? fallbackQuantity : 0,
        broken: fallbackStatus === "broken" ? fallbackQuantity : 0,
    };
};
const resolvePrimaryStatus = (counts) => {
    if (counts.new > 0) {
        return "new";
    }
    if (counts.old > 0) {
        return "old";
    }
    if (counts.repair > 0) {
        return "repair";
    }
    if (counts.broken > 0) {
        return "broken";
    }
    return "new";
};
const normalizeDb = (raw) => {
    const users = Array.isArray(raw?.users) ? raw.users : [];
    const reports = Array.isArray(raw?.reports) ? raw.reports : [];
    const instruments = Array.isArray(raw?.instruments) ? raw.instruments : [];
    const normalizeImageUrls = (instrument) => {
        if (Array.isArray(instrument?.imageUrls)) {
            return instrument.imageUrls
                .filter((value) => typeof value === "string")
                .map((value) => value.trim())
                .filter(Boolean);
        }
        if (typeof instrument?.imageUrl === "string" &&
            instrument.imageUrl.trim()) {
            return [instrument.imageUrl.trim()];
        }
        return [];
    };
    return {
        users: users.map((user, index) => ({
            id: toNumber(user?.id, index + 1),
            fullName: String(user?.fullName ?? user?.fullname ?? ""),
            password: String(user?.password ?? ""),
            role: normalizeRole(user?.role),
            email: String(user?.email ?? user?.gmail ?? ""),
            status: typeof user?.status === "boolean"
                ? user.status
                : Boolean(user?.starus ?? true),
            phone: String(user?.phone ?? ""),
            workPlace: String(user?.workPlace ?? user?.workplace ?? user?.ishJoyi ?? ""),
            about: String(user?.about ?? ""),
            avatarUrl: user?.avatarUrl ? String(user.avatarUrl) : null,
            createdAt: String(user?.createdAt ?? new Date().toISOString()),
        })),
        reports: reports.map((report, index) => {
            const agreedPayment = toNumber(report?.agreedPayment ?? report?.price, 0);
            const paidAmount = toNumber(report?.paidAmount, 0);
            const calculatedDebt = Math.max(agreedPayment - paidAmount, 0);
            return {
                id: toNumber(report?.id, index + 1),
                objectName: String(report?.objectName ?? ""),
                clientName: String(report?.clientName ?? ""),
                reportNumber: String(report?.reportNumber ?? ""),
                position: String(report?.position ?? report?.service ?? ""),
                status: String(report?.status ?? "pending"),
                phone: String(report?.phone ?? ""),
                note: String(report?.note ?? ""),
                agreedPayment,
                paidAmount,
                debt: toNumber(report?.debt, calculatedDebt),
                dueDate: String(report?.dueDate ?? ""),
                paymentType: String(report?.paymentType ?? ""),
                userId: toNumber(report?.userId, 0),
                createdAt: String(report?.createdAt ?? new Date().toISOString()),
            };
        }),
        instruments: instruments.map((instrument, index) => {
            const fallbackQuantity = Math.max(toNumber(instrument?.quantity, 0), 0);
            const fallbackStatus = normalizeInstrumentStatus(instrument?.status);
            const statusCounts = normalizeInstrumentStatusCounts(instrument?.statusCounts, fallbackStatus, fallbackQuantity);
            const quantity = statusCounts.new +
                statusCounts.old +
                statusCounts.repair +
                statusCounts.broken;
            return {
                id: toNumber(instrument?.id, index + 1),
                name: String(instrument?.name ?? ""),
                status: resolvePrimaryStatus(statusCounts),
                quantity,
                statusCounts,
                unit: String(instrument?.unit ?? "dona"),
                location: String(instrument?.location ?? ""),
                note: String(instrument?.note ?? ""),
                imageUrls: normalizeImageUrls(instrument),
                createdAt: String(instrument?.createdAt ?? new Date().toISOString()),
                updatedAt: String(instrument?.updatedAt ??
                    instrument?.createdAt ??
                    new Date().toISOString()),
            };
        }),
    };
};
const ensureDbFile = async () => {
    if (initialized) {
        return;
    }
    await fs_1.promises.mkdir(DATA_DIR, { recursive: true });
    try {
        await fs_1.promises.access(DB_FILE);
    }
    catch {
        const defaultDb = await createDefaultDb();
        await fs_1.promises.writeFile(DB_FILE, JSON.stringify(defaultDb, null, 2), "utf-8");
    }
    initialized = true;
};
const readDb = async () => {
    await ensureDbFile();
    const fileContent = await fs_1.promises.readFile(DB_FILE, "utf-8");
    const raw = JSON.parse(fileContent);
    const normalized = normalizeDb(raw);
    if (JSON.stringify(raw) !== JSON.stringify(normalized)) {
        await fs_1.promises.writeFile(DB_FILE, JSON.stringify(normalized, null, 2), "utf-8");
    }
    return normalized;
};
exports.readDb = readDb;
const writeDb = async (data) => {
    await ensureDbFile();
    await fs_1.promises.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
};
exports.writeDb = writeDb;
//# sourceMappingURL=json-db.js.map