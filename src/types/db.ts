import { AppRole } from "./auth";

export interface DbUser {
  id: number;
  fullName: string;
  password: string;
  role: AppRole;
  email: string;
  status: boolean;
  phone: string;
  workPlace: string;
  about: string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface DbReport {
  id: number;
  objectName: string;
  clientName: string;
  reportNumber: string;
  position: string;
  status: string;
  phone: string;
  note: string;
  agreedPayment: number;
  paidAmount: number;
  debt: number;
  dueDate: string;
  paymentType: string;
  userId: number;
  createdAt: string;
}

export interface JsonDatabase {
  users: DbUser[];
  reports: DbReport[];
}
