import jwt from "jsonwebtoken";
import { env } from "./env";
import { AppRole } from "../types/auth";

export interface JwtPayload {
  userId: number;
  role: AppRole;
}

export const signToken = (payload: JwtPayload) => {
  return jwt.sign(payload, env.jwtSecret as jwt.Secret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const verifyToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.jwtSecret) as JwtPayload;
};
