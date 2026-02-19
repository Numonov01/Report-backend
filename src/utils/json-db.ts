import bcrypt from "bcrypt";
import { promises as fs } from "fs";
import path from "path";
import { AppRole } from "../types/auth";
import { JsonDatabase } from "../types/db";

const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let initialized = false;

const createDefaultDb = async (): Promise<JsonDatabase> => {
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const userPassword = await bcrypt.hash("User123!", 10);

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
  };
};

const toNumber = (value: unknown, fallback: number) => {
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

const normalizeRole = (role: unknown): AppRole => {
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

const normalizeDb = (raw: any): JsonDatabase => {
  const users = Array.isArray(raw?.users) ? raw.users : [];
  const reports = Array.isArray(raw?.reports) ? raw.reports : [];

  return {
    users: users.map((user: any, index: number) => ({
      id: toNumber(user?.id, index + 1),
      fullName: String(user?.fullName ?? user?.fullname ?? ""),
      password: String(user?.password ?? ""),
      role: normalizeRole(user?.role),
      email: String(user?.email ?? user?.gmail ?? ""),
      status:
        typeof user?.status === "boolean"
          ? user.status
          : Boolean(user?.starus ?? true),
      phone: String(user?.phone ?? ""),
      workPlace: String(
        user?.workPlace ?? user?.workplace ?? user?.ishJoyi ?? "",
      ),
      about: String(user?.about ?? ""),
      avatarUrl: user?.avatarUrl ? String(user.avatarUrl) : null,
      createdAt: String(user?.createdAt ?? new Date().toISOString()),
    })),
    reports: reports.map((report: any, index: number) => {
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
  };
};

const ensureDbFile = async () => {
  if (initialized) {
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });

  try {
    await fs.access(DB_FILE);
  } catch {
    const defaultDb = await createDefaultDb();
    await fs.writeFile(DB_FILE, JSON.stringify(defaultDb, null, 2), "utf-8");
  }

  initialized = true;
};

export const readDb = async (): Promise<JsonDatabase> => {
  await ensureDbFile();
  const fileContent = await fs.readFile(DB_FILE, "utf-8");
  const raw = JSON.parse(fileContent);
  const normalized = normalizeDb(raw);

  if (JSON.stringify(raw) !== JSON.stringify(normalized)) {
    await fs.writeFile(DB_FILE, JSON.stringify(normalized, null, 2), "utf-8");
  }

  return normalized;
};

export const writeDb = async (data: JsonDatabase): Promise<void> => {
  await ensureDbFile();
  await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
};
