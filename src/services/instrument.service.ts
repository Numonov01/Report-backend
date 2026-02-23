import { readDb, writeDb } from "../utils/json-db";
import { InstrumentStatus, InstrumentStatusCounts } from "../types/db";

const allowedInstrumentStatuses: InstrumentStatus[] = [
  "new",
  "old",
  "repair",
  "broken",
];

const resolveInstrumentStatus = (status?: string): InstrumentStatus => {
  if (typeof status === "undefined") {
    return "new";
  }

  const normalized = status
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/\s+/g, " ");

  if (["yangi", "active"].includes(normalized)) {
    return "new";
  }

  if (["eski", "used"].includes(normalized)) {
    return "old";
  }

  if (["tamir", "tamir talab", "tamir kerak"].includes(normalized)) {
    return "repair";
  }

  if (["ishdan chiqqan", "nosoz", "inactive"].includes(normalized)) {
    return "broken";
  }

  if (allowedInstrumentStatuses.includes(normalized as InstrumentStatus)) {
    return normalized as InstrumentStatus;
  }

  throw new Error(
    "status faqat quyidagilardan biri bo‘lishi kerak: new, old, repair, broken",
  );
};

interface CreateInstrumentInput {
  name: string;
  status?: InstrumentStatus | string;
  quantity?: number;
  statusCounts?: Partial<InstrumentStatusCounts>;
  unit?: string;
  location?: string;
  note?: string;
  imageUrls?: string[];
}

interface UpdateInstrumentInput {
  name?: string;
  status?: InstrumentStatus | string;
  quantity?: number;
  statusCounts?: Partial<InstrumentStatusCounts>;
  unit?: string;
  location?: string;
  note?: string;
  imageUrls?: string[];
}

const toSafeCount = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(value, 0) : 0;

const getQuantityFromCounts = (counts: InstrumentStatusCounts): number =>
  counts.new + counts.old + counts.repair + counts.broken;

const resolvePrimaryStatus = (
  counts: InstrumentStatusCounts,
): InstrumentStatus => {
  if (counts.new > 0) {
    return "new";
  }

  if (counts.old > 0) {
    return "old";
  }

  if (counts.repair > 0) {
    return "repair";
  }

  if (counts.broken > 0) {
    return "broken";
  }

  return "new";
};

const resolveStatusCountsFromInput = (
  inputStatusCounts: Partial<InstrumentStatusCounts> | undefined,
  fallbackStatus: InstrumentStatus,
  fallbackQuantity: number,
): InstrumentStatusCounts => {
  if (inputStatusCounts) {
    return {
      new: toSafeCount(inputStatusCounts.new),
      old: toSafeCount(inputStatusCounts.old),
      repair: toSafeCount(inputStatusCounts.repair),
      broken: toSafeCount(inputStatusCounts.broken),
    };
  }

  return {
    new: fallbackStatus === "new" ? fallbackQuantity : 0,
    old: fallbackStatus === "old" ? fallbackQuantity : 0,
    repair: fallbackStatus === "repair" ? fallbackQuantity : 0,
    broken: fallbackStatus === "broken" ? fallbackQuantity : 0,
  };
};

export const getInstrumentsService = async () => {
  const db = await readDb();

  return [...db.instruments].sort(
    (first, second) =>
      new Date(second.updatedAt).getTime() -
      new Date(first.updatedAt).getTime(),
  );
};

export const getInstrumentByIdService = async (id: number) => {
  const db = await readDb();
  const instrument = db.instruments.find((item) => item.id === id);

  if (!instrument) {
    throw new Error("Instrument not found");
  }

  return instrument;
};

export const createInstrumentService = async (data: CreateInstrumentInput) => {
  const db = await readDb();
  const nextId = db.instruments.length
    ? Math.max(...db.instruments.map((item) => item.id)) + 1
    : 1;

  const now = new Date().toISOString();
  const resolvedStatus = resolveInstrumentStatus(data.status);
  const resolvedQuantity =
    typeof data.quantity === "number" ? Math.max(data.quantity, 0) : 0;
  const statusCounts = resolveStatusCountsFromInput(
    data.statusCounts,
    resolvedStatus,
    resolvedQuantity,
  );
  const quantity = getQuantityFromCounts(statusCounts);
  const primaryStatus = resolvePrimaryStatus(statusCounts);

  const instrument = {
    id: nextId,
    name: data.name,
    status: primaryStatus,
    quantity,
    statusCounts,
    unit: data.unit || "dona",
    location: data.location || "",
    note: data.note || "",
    imageUrls: Array.isArray(data.imageUrls)
      ? data.imageUrls.filter(
          (value) => typeof value === "string" && value.trim(),
        )
      : [],
    createdAt: now,
    updatedAt: now,
  };

  db.instruments.push(instrument);
  await writeDb(db);

  return instrument;
};

export const updateInstrumentService = async (
  id: number,
  data: UpdateInstrumentInput,
) => {
  const db = await readDb();
  const instrumentIndex = db.instruments.findIndex((item) => item.id === id);

  if (instrumentIndex === -1) {
    throw new Error("Instrument not found");
  }

  const current = db.instruments[instrumentIndex];
  const resolvedStatus =
    typeof data.status === "undefined"
      ? current.status
      : resolveInstrumentStatus(data.status);
  const resolvedQuantity =
    typeof data.quantity === "number"
      ? Math.max(data.quantity, 0)
      : current.quantity;
  const statusCounts = resolveStatusCountsFromInput(
    data.statusCounts,
    resolvedStatus,
    resolvedQuantity,
  );
  const quantity = getQuantityFromCounts(statusCounts);
  const primaryStatus = resolvePrimaryStatus(statusCounts);

  db.instruments[instrumentIndex] = {
    ...current,
    name: data.name ?? current.name,
    status: primaryStatus,
    quantity,
    statusCounts,
    unit: data.unit ?? current.unit,
    location: data.location ?? current.location,
    note: data.note ?? current.note,
    imageUrls:
      typeof data.imageUrls === "undefined"
        ? current.imageUrls
        : data.imageUrls,
    updatedAt: new Date().toISOString(),
  };

  await writeDb(db);
  return db.instruments[instrumentIndex];
};

export const deleteInstrumentService = async (id: number) => {
  const db = await readDb();
  const instrumentIndex = db.instruments.findIndex((item) => item.id === id);

  if (instrumentIndex === -1) {
    throw new Error("Instrument not found");
  }

  const [deleted] = db.instruments.splice(instrumentIndex, 1);
  await writeDb(db);

  return deleted;
};
