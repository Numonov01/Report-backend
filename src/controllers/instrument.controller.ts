import { Request, Response } from "express";
import {
  createInstrumentService,
  deleteInstrumentService,
  getInstrumentByIdService,
  getInstrumentsService,
  updateInstrumentService,
} from "../services/instrument.service";
import { deleteUploadedFilesByUrls } from "../utils/file.util";

const getUploadedInstrumentImageUrls = (req: Request): string[] => {
  if (!Array.isArray(req.files)) {
    return [];
  }

  return req.files.map((file) => `/uploads/instruments/${file.filename}`);
};

const parseStringArrayField = (value: unknown): string[] => {
  const result: string[] = [];

  const pushValue = (item: unknown) => {
    if (typeof item === "string") {
      const trimmed = item.trim();

      if (!trimmed) {
        return;
      }

      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);

          if (Array.isArray(parsed)) {
            parsed.forEach(pushValue);
            return;
          }
        } catch {
          return;
        }
      }

      result.push(trimmed);
      return;
    }

    if (Array.isArray(item)) {
      item.forEach(pushValue);
    }
  };

  pushValue(value);

  return Array.from(new Set(result));
};

const toOptionalText = (value: unknown): string | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }

  return value;
};

const toOptionalNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
};

const parseStatusCountsField = (
  value: unknown,
): { new: number; old: number; repair: number; broken: number } | undefined => {
  if (typeof value === "undefined") {
    return undefined;
  }

  const parseObject = (source: any) => ({
    new: toOptionalNumber(source?.new) ?? 0,
    old: toOptionalNumber(source?.old) ?? 0,
    repair: toOptionalNumber(source?.repair) ?? 0,
    broken: toOptionalNumber(source?.broken) ?? 0,
  });

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!trimmed) {
      return undefined;
    }

    try {
      const parsed = JSON.parse(trimmed);

      if (typeof parsed === "object" && parsed !== null) {
        return parseObject(parsed);
      }
    } catch {
      return undefined;
    }

    return undefined;
  }

  if (typeof value === "object" && value !== null) {
    return parseObject(value);
  }

  return undefined;
};

const getStatusCountsFromBody = (body: Record<string, unknown>) => {
  const fromStatusCounts = parseStatusCountsField(body.statusCounts);

  if (fromStatusCounts) {
    return fromStatusCounts;
  }

  const hasSeparateFields =
    typeof body.newCount !== "undefined" ||
    typeof body.oldCount !== "undefined" ||
    typeof body.repairCount !== "undefined" ||
    typeof body.brokenCount !== "undefined";

  if (!hasSeparateFields) {
    return undefined;
  }

  return {
    new: toOptionalNumber(body.newCount) ?? 0,
    old: toOptionalNumber(body.oldCount) ?? 0,
    repair: toOptionalNumber(body.repairCount) ?? 0,
    broken: toOptionalNumber(body.brokenCount) ?? 0,
  };
};

export const getInstrumentsController = async (
  _req: Request,
  res: Response,
) => {
  const instruments = await getInstrumentsService();
  return res.status(200).json(instruments);
};

export const getInstrumentByIdController = async (
  req: Request,
  res: Response,
) => {
  const instrumentId = Number(req.params.id);

  if (Number.isNaN(instrumentId)) {
    return res.status(400).json({ message: "id noto‘g‘ri" });
  }

  try {
    const instrument = await getInstrumentByIdService(instrumentId);
    return res.status(200).json(instrument);
  } catch {
    return res.status(404).json({ message: "Instrument topilmadi" });
  }
};

export const createInstrumentController = async (
  req: Request,
  res: Response,
) => {
  const uploadedImageUrls = getUploadedInstrumentImageUrls(req);
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

  if (!name) {
    await deleteUploadedFilesByUrls(uploadedImageUrls);

    return res.status(400).json({ message: "name majburiy" });
  }

  try {
    const statusCounts = getStatusCountsFromBody(
      req.body as Record<string, unknown>,
    );

    const instrument = await createInstrumentService({
      name,
      status: toOptionalText(req.body.status),
      quantity: toOptionalNumber(req.body.quantity),
      statusCounts,
      unit: toOptionalText(req.body.unit),
      location: toOptionalText(req.body.location),
      note: toOptionalText(req.body.note),
      imageUrls: uploadedImageUrls,
    });

    return res.status(201).json(instrument);
  } catch (error) {
    await deleteUploadedFilesByUrls(uploadedImageUrls);

    return res.status(400).json({ message: (error as Error).message });
  }
};

export const updateInstrumentController = async (
  req: Request,
  res: Response,
) => {
  const uploadedImageUrls = getUploadedInstrumentImageUrls(req);
  const instrumentId = Number(req.params.id);

  if (Number.isNaN(instrumentId)) {
    await deleteUploadedFilesByUrls(uploadedImageUrls);

    return res.status(400).json({ message: "id noto‘g‘ri" });
  }

  try {
    const current = await getInstrumentByIdService(instrumentId);
    const hasExistingImageUrlsField =
      typeof req.body.existingImageUrls !== "undefined" ||
      typeof req.body.imageUrls !== "undefined";
    const requestedExistingImageUrls = parseStringArrayField(
      req.body.existingImageUrls ?? req.body.imageUrls,
    );
    const requestedRemovedImageUrls = parseStringArrayField(
      req.body.removedImageUrls,
    );
    const removableImageUrls = current.imageUrls.filter((url) =>
      requestedRemovedImageUrls.includes(url),
    );
    const removableImageUrlSet = new Set(removableImageUrls);
    const keptExistingImageUrls = hasExistingImageUrlsField
      ? requestedExistingImageUrls.filter(
          (url) =>
            current.imageUrls.includes(url) && !removableImageUrlSet.has(url),
        )
      : current.imageUrls.filter((url) => !removableImageUrlSet.has(url));
    const finalImageUrls = Array.from(
      new Set([...keptExistingImageUrls, ...uploadedImageUrls]),
    );
    const nextName =
      typeof req.body.name === "string" ? req.body.name.trim() : undefined;
    const statusCounts = getStatusCountsFromBody(
      req.body as Record<string, unknown>,
    );

    if (typeof nextName !== "undefined" && !nextName) {
      await deleteUploadedFilesByUrls(uploadedImageUrls);

      return res.status(400).json({ message: "name bo‘sh bo‘lmasligi kerak" });
    }

    const updated = await updateInstrumentService(instrumentId, {
      ...(typeof nextName === "string" ? { name: nextName } : {}),
      ...(typeof req.body.status !== "undefined"
        ? { status: toOptionalText(req.body.status) }
        : {}),
      ...(typeof req.body.quantity !== "undefined"
        ? { quantity: toOptionalNumber(req.body.quantity) }
        : {}),
      ...(typeof statusCounts !== "undefined" ? { statusCounts } : {}),
      ...(typeof req.body.unit !== "undefined"
        ? { unit: toOptionalText(req.body.unit) }
        : {}),
      ...(typeof req.body.location !== "undefined"
        ? { location: toOptionalText(req.body.location) }
        : {}),
      ...(typeof req.body.note !== "undefined"
        ? { note: toOptionalText(req.body.note) }
        : {}),
      imageUrls: finalImageUrls,
    });

    await deleteUploadedFilesByUrls(removableImageUrls);

    return res.status(200).json(updated);
  } catch (error) {
    await deleteUploadedFilesByUrls(uploadedImageUrls);

    const message = (error as Error).message;
    const statusCode = message === "Instrument not found" ? 404 : 400;
    return res.status(statusCode).json({ message });
  }
};

export const deleteInstrumentController = async (
  req: Request,
  res: Response,
) => {
  const instrumentId = Number(req.params.id);

  if (Number.isNaN(instrumentId)) {
    return res.status(400).json({ message: "id noto‘g‘ri" });
  }

  try {
    const deleted = await deleteInstrumentService(instrumentId);
    await deleteUploadedFilesByUrls(deleted.imageUrls);

    return res
      .status(200)
      .json({ message: "Instrument o‘chirildi", data: deleted });
  } catch {
    return res.status(404).json({ message: "Instrument topilmadi" });
  }
};
