import { AppRole } from "./auth";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        role: AppRole;
      };
    }
  }
}

export {};
