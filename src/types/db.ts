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

export type InstrumentStatus = "new" | "old" | "repair" | "broken";

export interface InstrumentStatusCounts {
  new: number;
  old: number;
  repair: number;
  broken: number;
}

export interface DbInstrument {
  id: number;
  name: string;
  status: InstrumentStatus;
  quantity: number;
  statusCounts: InstrumentStatusCounts;
  unit: string;
  location: string;
  note: string;
  imageUrls: string[];
  createdAt: string;
  updatedAt: string;
}

export interface JsonDatabase {
  users: DbUser[];
  reports: DbReport[];
  instruments: DbInstrument[];
}
