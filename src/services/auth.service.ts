import bcrypt from "bcrypt";
import { signToken } from "../utils/jwt";
import { readDb } from "../utils/json-db";

interface LoginInput {
  email: string;
  password: string;
}

export const loginService = async ({ email, password }: LoginInput) => {
  const db = await readDb();
  const user = db.users.find((dbUser) => dbUser.email === email);

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    throw new Error("Invalid credentials");
  }

  const token = signToken({
    userId: user.id,
    role: user.role,
  });

  return {
    token,
    role: user.role,
    user: {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      phone: user.phone,
      workPlace: user.workPlace,
      email: user.email,
      status: user.status,
      createdAt: user.createdAt,
    },
  };
};
