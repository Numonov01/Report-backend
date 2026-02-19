import { Request, Response } from "express";
import { loginService } from "../services/auth.service";

export const loginController = async (req: Request, res: Response) => {
  const { email, identifier, password } = req.body;
  const resolvedEmail = email || identifier;

  if (!resolvedEmail || !password) {
    return res.status(400).json({ message: "email va password majburiy" });
  }

  try {
    const result = await loginService({ email: resolvedEmail, password });
    return res.status(200).json(result);
  } catch {
    return res.status(401).json({ message: "Invalid credentials" });
  }
};
