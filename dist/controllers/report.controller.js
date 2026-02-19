"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReportController = exports.updateReportController = exports.createReportController = exports.getReportsController = void 0;
const report_service_1 = require("../services/report.service");
const getReportsController = async (_req, res) => {
    const reports = await (0, report_service_1.getReportsService)();
    return res.status(200).json(reports);
};
exports.getReportsController = getReportsController;
const createReportController = async (req, res) => {
    const { objectName, clientName, reportNumber, position, service, status, phone, note, agreedPayment, price, paidAmount, debt, dueDate, paymentType, } = req.body;
    const resolvedPosition = position || service;
    const resolvedAgreedPayment = typeof agreedPayment === "number"
        ? agreedPayment
        : typeof price === "number"
            ? price
            : 0;
    if (!objectName ||
        !clientName ||
        !reportNumber ||
        !resolvedPosition ||
        !paymentType) {
        return res.status(400).json({ message: "Majburiy maydonlar to‘liq emas" });
    }
    if (typeof resolvedAgreedPayment !== "number") {
        return res
            .status(400)
            .json({ message: "agreedPayment number bo‘lishi kerak" });
    }
    const report = await (0, report_service_1.createReportService)({
        objectName,
        clientName,
        reportNumber,
        position: resolvedPosition,
        status,
        phone,
        note,
        agreedPayment: resolvedAgreedPayment,
        paidAmount,
        debt,
        dueDate,
        paymentType,
        userId: req.user.userId,
    });
    return res.status(201).json(report);
};
exports.createReportController = createReportController;
const updateReportController = async (req, res) => {
    const reportId = Number(req.params.id);
    if (Number.isNaN(reportId)) {
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    try {
        const { position, service, agreedPayment, price, ...rest } = req.body;
        const updatePayload = {
            ...rest,
            ...(position || service ? { position: position || service } : {}),
            ...(typeof agreedPayment === "number"
                ? { agreedPayment }
                : typeof price === "number"
                    ? { agreedPayment: price }
                    : {}),
        };
        const updated = await (0, report_service_1.updateReportService)(reportId, updatePayload);
        return res.status(200).json(updated);
    }
    catch {
        return res.status(404).json({ message: "Report topilmadi" });
    }
};
exports.updateReportController = updateReportController;
const deleteReportController = async (req, res) => {
    const reportId = Number(req.params.id);
    if (Number.isNaN(reportId)) {
        return res.status(400).json({ message: "id noto‘g‘ri" });
    }
    try {
        await (0, report_service_1.deleteReportService)(reportId);
        return res.status(200).json({ message: "Report o‘chirildi" });
    }
    catch {
        return res.status(404).json({ message: "Report topilmadi" });
    }
};
exports.deleteReportController = deleteReportController;
//# sourceMappingURL=report.controller.js.map