"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteReportService = exports.updateReportService = exports.createReportService = exports.getReportsService = void 0;
const json_db_1 = require("../utils/json-db");
const getReportsService = async () => {
    const db = await (0, json_db_1.readDb)();
    return [...db.reports]
        .sort((first, second) => new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime())
        .map((report) => {
        const user = db.users.find((dbUser) => dbUser.id === report.userId);
        return {
            ...report,
            user: user
                ? {
                    id: user.id,
                    fullName: user.fullName,
                    role: user.role,
                    phone: user.phone,
                    email: user.email,
                }
                : null,
        };
    });
};
exports.getReportsService = getReportsService;
const createReportService = async (data) => {
    const db = await (0, json_db_1.readDb)();
    const nextId = db.reports.length
        ? Math.max(...db.reports.map((report) => report.id)) + 1
        : 1;
    const agreedPayment = typeof data.agreedPayment === "number" ? data.agreedPayment : 0;
    const paidAmount = typeof data.paidAmount === "number" ? data.paidAmount : 0;
    const debt = typeof data.debt === "number"
        ? data.debt
        : Math.max(agreedPayment - paidAmount, 0);
    const report = {
        id: nextId,
        objectName: data.objectName,
        clientName: data.clientName,
        reportNumber: data.reportNumber,
        position: data.position,
        status: data.status || "pending",
        phone: data.phone || "",
        note: data.note || "",
        agreedPayment,
        paidAmount,
        debt,
        dueDate: data.dueDate || "",
        paymentType: data.paymentType,
        userId: data.userId,
        createdAt: new Date().toISOString(),
    };
    db.reports.push(report);
    await (0, json_db_1.writeDb)(db);
    return report;
};
exports.createReportService = createReportService;
const updateReportService = async (id, data) => {
    const db = await (0, json_db_1.readDb)();
    const reportIndex = db.reports.findIndex((report) => report.id === id);
    if (reportIndex === -1) {
        throw new Error("Report not found");
    }
    const current = db.reports[reportIndex];
    const nextAgreedPayment = typeof data.agreedPayment === "number"
        ? data.agreedPayment
        : current.agreedPayment;
    const nextPaidAmount = typeof data.paidAmount === "number" ? data.paidAmount : current.paidAmount;
    const nextDebt = typeof data.debt === "number"
        ? data.debt
        : Math.max(nextAgreedPayment - nextPaidAmount, 0);
    db.reports[reportIndex] = {
        ...current,
        objectName: data.objectName ?? current.objectName,
        clientName: data.clientName ?? current.clientName,
        reportNumber: data.reportNumber ?? current.reportNumber,
        position: data.position ?? current.position,
        status: data.status ?? current.status,
        phone: data.phone ?? current.phone,
        note: data.note ?? current.note,
        agreedPayment: nextAgreedPayment,
        paidAmount: nextPaidAmount,
        debt: nextDebt,
        dueDate: data.dueDate ?? current.dueDate,
        paymentType: data.paymentType ?? current.paymentType,
    };
    await (0, json_db_1.writeDb)(db);
    return db.reports[reportIndex];
};
exports.updateReportService = updateReportService;
const deleteReportService = async (id) => {
    const db = await (0, json_db_1.readDb)();
    const reportIndex = db.reports.findIndex((report) => report.id === id);
    if (reportIndex === -1) {
        throw new Error("Report not found");
    }
    const [deleted] = db.reports.splice(reportIndex, 1);
    await (0, json_db_1.writeDb)(db);
    return deleted;
};
exports.deleteReportService = deleteReportService;
//# sourceMappingURL=report.service.js.map