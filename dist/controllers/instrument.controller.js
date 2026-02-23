"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteInstrumentController = exports.updateInstrumentController = exports.createInstrumentController = exports.getInstrumentByIdController = exports.getInstrumentsController = void 0;
const instrument_service_1 = require("../services/instrument.service");
const file_util_1 = require("../utils/file.util");
const getUploadedInstrumentImageUrls = (req) => {
    if (!Array.isArray(req.files)) {
        return [];
    }
    return req.files.map((file) => `/uploads/instruments/${file.filename}`);
};
const parseStringArrayField = (value) => {
    const result = [];
    const pushValue = (item) => {
        if (typeof item === "string") {
            const trimmed = item.trim();
            if (!trimmed) {
                return;
            }
            if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
                try {
                    const parsed = JSON.parse(trimmed);
                    if (Array.isArray(parsed)) {
                        parsed.forEach(pushValue);
                        return;
                    }
                }
                catch {
                    return;
                }
            }
            result.push(trimmed);
            return;
        }
        if (Array.isArray(item)) {
            item.forEach(pushValue);
        }
    };
    pushValue(value);
    return Array.from(new Set(result));
};
const toOptionalText = (value) => {
    if (typeof value !== "string") {
        return undefined;
    }
    return value;
};
const toOptionalNumber = (value) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === "string" && value.trim()) {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) {
            return parsed;
        }
    }
    return undefined;
};
const parseStatusCountsField = (value) => {
    if (typeof value === "undefined") {
        return undefined;
    }
    const parseObject = (source) => ({
        new: toOptionalNumber(source?.new) ?? 0,
        old: toOptionalNumber(source?.old) ?? 0,
        repair: toOptionalNumber(source?.repair) ?? 0,
        broken: toOptionalNumber(source?.broken) ?? 0,
    });
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) {
            return undefined;
        }
        try {
            const parsed = JSON.parse(trimmed);
            if (typeof parsed === "object" && parsed !== null) {
                return parseObject(parsed);
            }
        }
        catch {
            return undefined;
        }
        return undefined;
    }
    if (typeof value === "object" && value !== null) {
        return parseObject(value);
    }
    return undefined;
};
const getStatusCountsFromBody = (body) => {
    const fromStatusCounts = parseStatusCountsField(body.statusCounts);
    if (fromStatusCounts) {
        return fromStatusCounts;
    }
    const hasSeparateFields = typeof body.newCount !== "undefined" ||
        typeof body.oldCount !== "undefined" ||
        typeof body.repairCount !== "undefined" ||
        typeof body.brokenCount !== "undefined";
    if (!hasSeparateFields) {
        return undefined;
    }
    return {
        new: toOptionalNumber(body.newCount) ?? 0,
        old: toOptionalNumber(body.oldCount) ?? 0,
        repair: toOptionalNumber(body.repairCount) ?? 0,
        broken: toOptionalNumber(body.brokenCount) ?? 0,
    };
};
const getInstrumentsController = async (_req, res) => {
    const instruments = await (0, instrument_service_1.getInstrumentsService)();
    return res.status(200).json(instruments);
};
exports.getInstrumentsController = getInstrumentsController;
const getInstrumentByIdController = async (req, res) => {
    const instrumentId = Number(req.params.id);
    if (Number.isNaN(instrumentId)) {
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    try {
        const instrument = await (0, instrument_service_1.getInstrumentByIdService)(instrumentId);
        return res.status(200).json(instrument);
    }
    catch {
        return res.status(404).json({ message: "Instrument topilmadi" });
    }
};
exports.getInstrumentByIdController = getInstrumentByIdController;
const createInstrumentController = async (req, res) => {
    const uploadedImageUrls = getUploadedInstrumentImageUrls(req);
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name) {
        await (0, file_util_1.deleteUploadedFilesByUrls)(uploadedImageUrls);
        return res.status(400).json({ message: "name majburiy" });
    }
    try {
        const statusCounts = getStatusCountsFromBody(req.body);
        const instrument = await (0, instrument_service_1.createInstrumentService)({
            name,
            status: toOptionalText(req.body.status),
            quantity: toOptionalNumber(req.body.quantity),
            statusCounts,
            unit: toOptionalText(req.body.unit),
            location: toOptionalText(req.body.location),
            note: toOptionalText(req.body.note),
            imageUrls: uploadedImageUrls,
        });
        return res.status(201).json(instrument);
    }
    catch (error) {
        await (0, file_util_1.deleteUploadedFilesByUrls)(uploadedImageUrls);
        return res.status(400).json({ message: error.message });
    }
};
exports.createInstrumentController = createInstrumentController;
const updateInstrumentController = async (req, res) => {
    const uploadedImageUrls = getUploadedInstrumentImageUrls(req);
    const instrumentId = Number(req.params.id);
    if (Number.isNaN(instrumentId)) {
        await (0, file_util_1.deleteUploadedFilesByUrls)(uploadedImageUrls);
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    try {
        const current = await (0, instrument_service_1.getInstrumentByIdService)(instrumentId);
        const hasExistingImageUrlsField = typeof req.body.existingImageUrls !== "undefined" ||
            typeof req.body.imageUrls !== "undefined";
        const requestedExistingImageUrls = parseStringArrayField(req.body.existingImageUrls ?? req.body.imageUrls);
        const requestedRemovedImageUrls = parseStringArrayField(req.body.removedImageUrls);
        const removableImageUrls = current.imageUrls.filter((url) => requestedRemovedImageUrls.includes(url));
        const removableImageUrlSet = new Set(removableImageUrls);
        const keptExistingImageUrls = hasExistingImageUrlsField
            ? requestedExistingImageUrls.filter((url) => current.imageUrls.includes(url) && !removableImageUrlSet.has(url))
            : current.imageUrls.filter((url) => !removableImageUrlSet.has(url));
        const finalImageUrls = Array.from(new Set([...keptExistingImageUrls, ...uploadedImageUrls]));
        const nextName = typeof req.body.name === "string" ? req.body.name.trim() : undefined;
        const statusCounts = getStatusCountsFromBody(req.body);
        if (typeof nextName !== "undefined" && !nextName) {
            await (0, file_util_1.deleteUploadedFilesByUrls)(uploadedImageUrls);
            return res.status(400).json({ message: "name bo‘sh bo‘lmasligi kerak" });
        }
        const updated = await (0, instrument_service_1.updateInstrumentService)(instrumentId, {
            ...(typeof nextName === "string" ? { name: nextName } : {}),
            ...(typeof req.body.status !== "undefined"
                ? { status: toOptionalText(req.body.status) }
                : {}),
            ...(typeof req.body.quantity !== "undefined"
                ? { quantity: toOptionalNumber(req.body.quantity) }
                : {}),
            ...(typeof statusCounts !== "undefined" ? { statusCounts } : {}),
            ...(typeof req.body.unit !== "undefined"
                ? { unit: toOptionalText(req.body.unit) }
                : {}),
            ...(typeof req.body.location !== "undefined"
                ? { location: toOptionalText(req.body.location) }
                : {}),
            ...(typeof req.body.note !== "undefined"
                ? { note: toOptionalText(req.body.note) }
                : {}),
            imageUrls: finalImageUrls,
        });
        await (0, file_util_1.deleteUploadedFilesByUrls)(removableImageUrls);
        return res.status(200).json(updated);
    }
    catch (error) {
        await (0, file_util_1.deleteUploadedFilesByUrls)(uploadedImageUrls);
        const message = error.message;
        const statusCode = message === "Instrument not found" ? 404 : 400;
        return res.status(statusCode).json({ message });
    }
};
exports.updateInstrumentController = updateInstrumentController;
const deleteInstrumentController = async (req, res) => {
    const instrumentId = Number(req.params.id);
    if (Number.isNaN(instrumentId)) {
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    try {
        const deleted = await (0, instrument_service_1.deleteInstrumentService)(instrumentId);
        await (0, file_util_1.deleteUploadedFilesByUrls)(deleted.imageUrls);
        return res
            .status(200)
            .json({ message: "Instrument o‘chirildi", data: deleted });
    }
    catch {
        return res.status(404).json({ message: "Instrument topilmadi" });
    }
};
exports.deleteInstrumentController = deleteInstrumentController;
//# sourceMappingURL=instrument.controller.js.map