import bcrypt from "bcrypt";
import { AppRole } from "../types/auth";
import { readDb, writeDb } from "../utils/json-db";

interface CreateUserInput {
  fullName: string;
  password?: string;
  role: AppRole;
  email: string;
  status?: boolean;
  phone: string;
  workPlace?: string;
}

interface UpdateUserInput {
  fullName?: string;
  password?: string;
  role?: AppRole;
  email?: string;
  status?: boolean;
  phone?: string;
  workPlace?: string;
  about?: string;
  avatarUrl?: string | null;
}

const sanitizeUser = (user: {
  id: number;
  fullName: string;
  role: AppRole;
  email: string;
  status: boolean;
  phone: string;
  workPlace: string;
  about: string;
  avatarUrl: string | null;
  createdAt: string;
}) => user;

const getUserIndexOrThrow = (userId: number, users: Array<{ id: number }>) => {
  const userIndex = users.findIndex((user) => user.id === userId);

  if (userIndex === -1) {
    throw new Error("User not found");
  }

  return userIndex;
};

export const getUsersService = async () => {
  const db = await readDb();

  return [...db.users]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    )
    .map(({ password, ...user }) => sanitizeUser(user));
};

export const createUserService = async (data: CreateUserInput) => {
  const db = await readDb();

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

  const initialPassword =
    typeof data.password === "string" && data.password.trim().length > 0
      ? data.password
      : data.role;

  const hashedPassword = await bcrypt.hash(initialPassword, 10);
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
  await writeDb(db);

  const { password, ...sanitized } = user;
  return sanitizeUser(sanitized);
};

export const updateUserService = async (id: number, data: UpdateUserInput) => {
  const db = await readDb();
  const userIndex = getUserIndexOrThrow(id, db.users);

  const current = db.users[userIndex];

  if (data.email && data.email !== current.email) {
    const emailExists = db.users.some(
      (user) => user.id !== id && user.email === data.email,
    );

    if (emailExists) {
      throw new Error("Email allaqachon mavjud");
    }
  }

  if (data.phone && data.phone !== current.phone) {
    const phoneExists = db.users.some(
      (user) => user.id !== id && user.phone === data.phone,
    );

    if (phoneExists) {
      throw new Error("Telefon allaqachon mavjud");
    }
  }

  const nextPassword = data.password
    ? await bcrypt.hash(data.password, 10)
    : current.password;

  db.users[userIndex] = {
    ...current,
    fullName: data.fullName ?? current.fullName,
    password: nextPassword,
    role: data.role ?? current.role,
    email: data.email ?? current.email,
    status: typeof data.status === "boolean" ? data.status : current.status,
    phone: data.phone ?? current.phone,
    workPlace:
      typeof data.workPlace === "string" ? data.workPlace : current.workPlace,
    about: typeof data.about === "string" ? data.about : current.about,
    avatarUrl:
      typeof data.avatarUrl === "undefined"
        ? current.avatarUrl
        : data.avatarUrl,
  };

  await writeDb(db);

  const { password, ...sanitized } = db.users[userIndex];
  return sanitizeUser(sanitized);
};

export const deleteUserService = async (id: number) => {
  const db = await readDb();
  const userIndex = getUserIndexOrThrow(id, db.users);

  const [deletedUser] = db.users.splice(userIndex, 1);
  // db.reports = db.reports.filter((report) => report.userId !== id);
  await writeDb(db);

  const { password, ...sanitized } = deletedUser;
  return sanitizeUser(sanitized);
};

export const getMyAccountService = async (userId: number) => {
  const db = await readDb();
  const userIndex = getUserIndexOrThrow(userId, db.users);

  const { password, ...sanitized } = db.users[userIndex];
  return sanitizeUser(sanitized);
};

export const updateMyAccountService = async (
  userId: number,
  data: Pick<
    UpdateUserInput,
    "fullName" | "email" | "phone" | "workPlace" | "about"
  >,
) => {
  return updateUserService(userId, data);
};

export const changeMyPasswordService = async (
  userId: number,
  currentPassword: string,
  newPassword: string,
) => {
  const db = await readDb();
  const userIndex = getUserIndexOrThrow(userId, db.users);
  const user = db.users[userIndex];

  const passwordMatch = await bcrypt.compare(currentPassword, user.password);

  if (!passwordMatch) {
    throw new Error("Current password is incorrect");
  }

  db.users[userIndex] = {
    ...user,
    password: await bcrypt.hash(newPassword, 10),
  };

  await writeDb(db);
};

export const setMyAvatarService = async (userId: number, avatarUrl: string) => {
  const db = await readDb();
  const userIndex = getUserIndexOrThrow(userId, db.users);
  const current = db.users[userIndex];
  const previousAvatarUrl = current.avatarUrl;

  db.users[userIndex] = {
    ...current,
    avatarUrl,
  };

  await writeDb(db);

  const { password, ...sanitized } = db.users[userIndex];
  return {
    user: sanitizeUser(sanitized),
    previousAvatarUrl,
  };
};

export const deleteMyAvatarService = async (userId: number) => {
  const db = await readDb();
  const userIndex = getUserIndexOrThrow(userId, db.users);
  const current = db.users[userIndex];
  const previousAvatarUrl = current.avatarUrl;

  db.users[userIndex] = {
    ...current,
    avatarUrl: null,
  };

  await writeDb(db);

  const { password, ...sanitized } = db.users[userIndex];
  return {
    user: sanitizeUser(sanitized),
    previousAvatarUrl,
  };
};
