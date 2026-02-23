"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteInstrumentService = exports.updateInstrumentService = exports.createInstrumentService = exports.getInstrumentByIdService = exports.getInstrumentsService = void 0;
const json_db_1 = require("../utils/json-db");
const allowedInstrumentStatuses = [
    "new",
    "old",
    "repair",
    "broken",
];
const resolveInstrumentStatus = (status) => {
    if (typeof status === "undefined") {
        return "new";
    }
    const normalized = status
        .trim()
        .toLowerCase()
        .replace(/[’']/g, "")
        .replace(/\s+/g, " ");
    if (["yangi", "active"].includes(normalized)) {
        return "new";
    }
    if (["eski", "used"].includes(normalized)) {
        return "old";
    }
    if (["tamir", "tamir talab", "tamir kerak"].includes(normalized)) {
        return "repair";
    }
    if (["ishdan chiqqan", "nosoz", "inactive"].includes(normalized)) {
        return "broken";
    }
    if (allowedInstrumentStatuses.includes(normalized)) {
        return normalized;
    }
    throw new Error("status faqat quyidagilardan biri bo‘lishi kerak: new, old, repair, broken");
};
const toSafeCount = (value) => typeof value === "number" && Number.isFinite(value) ? Math.max(value, 0) : 0;
const getQuantityFromCounts = (counts) => counts.new + counts.old + counts.repair + counts.broken;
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
const resolveStatusCountsFromInput = (inputStatusCounts, fallbackStatus, fallbackQuantity) => {
    if (inputStatusCounts) {
        return {
            new: toSafeCount(inputStatusCounts.new),
            old: toSafeCount(inputStatusCounts.old),
            repair: toSafeCount(inputStatusCounts.repair),
            broken: toSafeCount(inputStatusCounts.broken),
        };
    }
    return {
        new: fallbackStatus === "new" ? fallbackQuantity : 0,
        old: fallbackStatus === "old" ? fallbackQuantity : 0,
        repair: fallbackStatus === "repair" ? fallbackQuantity : 0,
        broken: fallbackStatus === "broken" ? fallbackQuantity : 0,
    };
};
const getInstrumentsService = async () => {
    const db = await (0, json_db_1.readDb)();
    return [...db.instruments].sort((first, second) => new Date(second.updatedAt).getTime() -
        new Date(first.updatedAt).getTime());
};
exports.getInstrumentsService = getInstrumentsService;
const getInstrumentByIdService = async (id) => {
    const db = await (0, json_db_1.readDb)();
    const instrument = db.instruments.find((item) => item.id === id);
    if (!instrument) {
        throw new Error("Instrument not found");
    }
    return instrument;
};
exports.getInstrumentByIdService = getInstrumentByIdService;
const createInstrumentService = async (data) => {
    const db = await (0, json_db_1.readDb)();
    const nextId = db.instruments.length
        ? Math.max(...db.instruments.map((item) => item.id)) + 1
        : 1;
    const now = new Date().toISOString();
    const resolvedStatus = resolveInstrumentStatus(data.status);
    const resolvedQuantity = typeof data.quantity === "number" ? Math.max(data.quantity, 0) : 0;
    const statusCounts = resolveStatusCountsFromInput(data.statusCounts, resolvedStatus, resolvedQuantity);
    const quantity = getQuantityFromCounts(statusCounts);
    const primaryStatus = resolvePrimaryStatus(statusCounts);
    const instrument = {
        id: nextId,
        name: data.name,
        status: primaryStatus,
        quantity,
        statusCounts,
        unit: data.unit || "dona",
        location: data.location || "",
        note: data.note || "",
        imageUrls: Array.isArray(data.imageUrls)
            ? data.imageUrls.filter((value) => typeof value === "string" && value.trim())
            : [],
        createdAt: now,
        updatedAt: now,
    };
    db.instruments.push(instrument);
    await (0, json_db_1.writeDb)(db);
    return instrument;
};
exports.createInstrumentService = createInstrumentService;
const updateInstrumentService = async (id, data) => {
    const db = await (0, json_db_1.readDb)();
    const instrumentIndex = db.instruments.findIndex((item) => item.id === id);
    if (instrumentIndex === -1) {
        throw new Error("Instrument not found");
    }
    const current = db.instruments[instrumentIndex];
    const resolvedStatus = typeof data.status === "undefined"
        ? current.status
        : resolveInstrumentStatus(data.status);
    const resolvedQuantity = typeof data.quantity === "number" ? Math.max(data.quantity, 0) : current.quantity;
    const statusCounts = resolveStatusCountsFromInput(data.statusCounts, resolvedStatus, resolvedQuantity);
    const quantity = getQuantityFromCounts(statusCounts);
    const primaryStatus = resolvePrimaryStatus(statusCounts);
    db.instruments[instrumentIndex] = {
        ...current,
        name: data.name ?? current.name,
        status: primaryStatus,
        quantity,
        statusCounts,
        unit: data.unit ?? current.unit,
        location: data.location ?? current.location,
        note: data.note ?? current.note,
        imageUrls: typeof data.imageUrls === "undefined"
            ? current.imageUrls
            : data.imageUrls,
        updatedAt: new Date().toISOString(),
    };
    await (0, json_db_1.writeDb)(db);
    return db.instruments[instrumentIndex];
};
exports.updateInstrumentService = updateInstrumentService;
const deleteInstrumentService = async (id) => {
    const db = await (0, json_db_1.readDb)();
    const instrumentIndex = db.instruments.findIndex((item) => item.id === id);
    if (instrumentIndex === -1) {
        throw new Error("Instrument not found");
    }
    const [deleted] = db.instruments.splice(instrumentIndex, 1);
    await (0, json_db_1.writeDb)(db);
    return deleted;
};
exports.deleteInstrumentService = deleteInstrumentService;
//# sourceMappingURL=instrument.service.js.map