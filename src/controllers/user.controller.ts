import { Request, Response } from "express";
import {
  createUserService,
  deleteUserService,
  getUsersService,
  updateUserService,
} from "../services/user.service";
import { AppRole } from "../types/auth";

const normalizeRole = (role: unknown): AppRole | null => {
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

export const getUsersController = async (_req: Request, res: Response) => {
  const users = await getUsersService();

  return res.status(200).json(users);
};

export const createUserController = async (req: Request, res: Response) => {
  const { fullName, password, role, email, status, phone, workPlace } =
    req.body;
  const normalizedRole = normalizeRole(role);

  if (!fullName || !email || !phone || !normalizedRole) {
    return res.status(400).json({ message: "Majburiy maydonlar to‘liq emas" });
  }

  try {
    const user = await createUserService({
      fullName,
      password,
      role: normalizedRole,
      email,
      status,
      phone,
      ...(typeof workPlace === "string" ? { workPlace } : {}),
    });

    return res.status(201).json(user);
  } catch (error) {
    const message = (error as Error).message;
    const statusCode = message.includes("allaqachon mavjud") ? 409 : 400;
    return res.status(statusCode).json({ message });
  }
};

export const updateUserController = async (req: Request, res: Response) => {
  const userId = Number(req.params.id);

  if (Number.isNaN(userId)) {
    return res.status(400).json({ message: "id noto‘g‘ri" });
  }

  const { role } = req.body;
  const normalizedRole =
    typeof role === "undefined" ? undefined : normalizeRole(role);

  if (typeof role !== "undefined" && !normalizedRole) {
    return res.status(400).json({
      message:
        "role admin, manager, boss, worker (yoki Administrator, Meneger, Boshliq, Ishchi) bo‘lishi kerak",
    });
  }

  try {
    const user = await updateUserService(userId, {
      ...req.body,
      ...(normalizedRole ? { role: normalizedRole as AppRole } : {}),
    });

    return res.status(200).json(user);
  } catch (error) {
    const message = (error as Error).message;
    const statusCode =
      message === "User not found"
        ? 404
        : message.includes("allaqachon mavjud")
          ? 409
          : 400;
    return res.status(statusCode).json({ message });
  }
};

export const deleteUserController = async (req: Request, res: Response) => {
  const userId = Number(req.params.id);

  if (Number.isNaN(userId)) {
    return res.status(400).json({ message: "id noto‘g‘ri" });
  }

  try {
    const user = await deleteUserService(userId);
    return res.status(200).json({ message: "User o‘chirildi", user });
  } catch (error) {
    const message = (error as Error).message;
    return res.status(404).json({ message });
  }
};
