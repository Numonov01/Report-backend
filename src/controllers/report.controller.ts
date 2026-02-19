import { Request, Response } from "express";
import {
  createReportService,
  deleteReportService,
  getReportsService,
  updateReportService,
} from "../services/report.service";

export const getReportsController = async (_req: Request, res: Response) => {
  const reports = await getReportsService();
  return res.status(200).json(reports);
};

export const createReportController = async (req: Request, res: Response) => {
  const {
    objectName,
    clientName,
    reportNumber,
    position,
    service,
    status,
    phone,
    note,
    agreedPayment,
    price,
    paidAmount,
    debt,
    dueDate,
    paymentType,
  } = req.body;

  const resolvedPosition = position || service;
  const resolvedAgreedPayment =
    typeof agreedPayment === "number"
      ? agreedPayment
      : typeof price === "number"
        ? price
        : 0;

  if (
    !objectName ||
    !clientName ||
    !reportNumber ||
    !resolvedPosition ||
    !paymentType
  ) {
    return res.status(400).json({ message: "Majburiy maydonlar to‘liq emas" });
  }

  if (typeof resolvedAgreedPayment !== "number") {
    return res
      .status(400)
      .json({ message: "agreedPayment number bo‘lishi kerak" });
  }

  const report = await createReportService({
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
    userId: req.user!.userId,
  });

  return res.status(201).json(report);
};

export const updateReportController = async (req: Request, res: Response) => {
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

    const updated = await updateReportService(reportId, updatePayload);
    return res.status(200).json(updated);
  } catch {
    return res.status(404).json({ message: "Report topilmadi" });
  }
};

export const deleteReportController = async (req: Request, res: Response) => {
  const reportId = Number(req.params.id);

  if (Number.isNaN(reportId)) {
    return res.status(400).json({ message: "id noto‘g‘ri" });
  }

  try {
    await deleteReportService(reportId);
    return res.status(200).json({ message: "Report o‘chirildi" });
  } catch {
    return res.status(404).json({ message: "Report topilmadi" });
  }
};
