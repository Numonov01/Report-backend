import { readDb, writeDb } from "../utils/json-db";

interface CreateReportInput {
  objectName: string;
  clientName: string;
  reportNumber: string;
  position: string;
  status?: string;
  phone?: string;
  note?: string;
  agreedPayment?: number;
  paidAmount?: number;
  debt?: number;
  dueDate?: string;
  paymentType: string;
  userId: number;
}

interface UpdateReportInput {
  objectName?: string;
  clientName?: string;
  reportNumber?: string;
  position?: string;
  status?: string;
  phone?: string;
  note?: string;
  agreedPayment?: number;
  paidAmount?: number;
  debt?: number;
  dueDate?: string;
  paymentType?: string;
}

export const getReportsService = async () => {
  const db = await readDb();

  return [...db.reports]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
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

export const createReportService = async (data: CreateReportInput) => {
  const db = await readDb();
  const nextId = db.reports.length
    ? Math.max(...db.reports.map((report) => report.id)) + 1
    : 1;

  const agreedPayment =
    typeof data.agreedPayment === "number" ? data.agreedPayment : 0;
  const paidAmount = typeof data.paidAmount === "number" ? data.paidAmount : 0;
  const debt =
    typeof data.debt === "number"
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
  await writeDb(db);

  return report;
};

export const updateReportService = async (
  id: number,
  data: UpdateReportInput,
) => {
  const db = await readDb();
  const reportIndex = db.reports.findIndex((report) => report.id === id);

  if (reportIndex === -1) {
    throw new Error("Report not found");
  }

  const current = db.reports[reportIndex];
  const nextAgreedPayment =
    typeof data.agreedPayment === "number"
      ? data.agreedPayment
      : current.agreedPayment;
  const nextPaidAmount =
    typeof data.paidAmount === "number" ? data.paidAmount : current.paidAmount;
  const nextDebt =
    typeof data.debt === "number"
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

  await writeDb(db);
  return db.reports[reportIndex];
};

export const deleteReportService = async (id: number) => {
  const db = await readDb();
  const reportIndex = db.reports.findIndex((report) => report.id === id);

  if (reportIndex === -1) {
    throw new Error("Report not found");
  }

  const [deleted] = db.reports.splice(reportIndex, 1);
  await writeDb(db);

  return deleted;
};
