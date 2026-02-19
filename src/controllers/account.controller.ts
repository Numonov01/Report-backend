import { Request, Response } from "express";
import {
  changeMyPasswordService,
  deleteMyAvatarService,
  getMyAccountService,
  setMyAvatarService,
  updateMyAccountService,
} from "../services/user.service";
import { deleteUploadedFileByUrl } from "../utils/file.util";

export const getMyAccountController = async (req: Request, res: Response) => {
  const account = await getMyAccountService(req.user!.userId);
  return res.status(200).json(account);
};

export const updateMyAccountController = async (
  req: Request,
  res: Response,
) => {
  const { fullName, email, phone, workPlace, about } = req.body;

  try {
    const currentAccount = await getMyAccountService(req.user!.userId);

    const account = await updateMyAccountService(req.user!.userId, {
      fullName:
        typeof fullName === "string" && fullName.trim()
          ? fullName
          : currentAccount.fullName,
      email:
        typeof email === "string" && email.trim()
          ? email
          : currentAccount.email,
      phone:
        typeof phone === "string" && phone.trim()
          ? phone
          : currentAccount.phone,
      ...(typeof workPlace === "string" ? { workPlace } : {}),
      ...(typeof about === "string" ? { about } : {}),
    });

    if (req.file) {
      const avatarUrl = `/uploads/avatars/${req.file.filename}`;
      const avatarResult = await setMyAvatarService(
        req.user!.userId,
        avatarUrl,
      );
      await deleteUploadedFileByUrl(avatarResult.previousAvatarUrl);

      return res.status(200).json({
        ...avatarResult.user,
      });
    }

    return res.status(200).json(account);
  } catch (error) {
    if (req.file) {
      await deleteUploadedFileByUrl(`/uploads/avatars/${req.file.filename}`);
    }

    const message = (error as Error).message;
    const statusCode = message.includes("allaqachon mavjud") ? 409 : 400;
    return res.status(statusCode).json({ message });
  }
};

export const changeMyPasswordController = async (
  req: Request,
  res: Response,
) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return res
      .status(400)
      .json({ message: "Barcha parol maydonlari majburiy" });
  }

  if (newPassword !== confirmPassword) {
    return res
      .status(400)
      .json({ message: "Yangi parol tasdiqlash bilan mos emas" });
  }

  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ message: "Yangi parol kamida 6 ta belgidan iborat bo‘lsin" });
  }

  try {
    await changeMyPasswordService(
      req.user!.userId,
      currentPassword,
      newPassword,
    );
    return res.status(200).json({ message: "Parol muvaffaqiyatli yangilandi" });
  } catch (error) {
    const message = (error as Error).message;
    const statusCode = message === "Current password is incorrect" ? 400 : 404;
    return res.status(statusCode).json({ message });
  }
};

export const uploadMyAvatarController = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: "Rasm fayl yuborilmadi" });
  }

  try {
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    const result = await setMyAvatarService(req.user!.userId, avatarUrl);

    await deleteUploadedFileByUrl(result.previousAvatarUrl);

    return res.status(200).json({
      message: "Avatar yangilandi",
      avatarUrl,
      user: result.user,
    });
  } catch (error) {
    await deleteUploadedFileByUrl(`/uploads/avatars/${req.file.filename}`);
    return res.status(400).json({ message: (error as Error).message });
  }
};

export const deleteMyAvatarController = async (req: Request, res: Response) => {
  try {
    const result = await deleteMyAvatarService(req.user!.userId);
    await deleteUploadedFileByUrl(result.previousAvatarUrl);

    return res.status(200).json({
      message: "Avatar o‘chirildi",
      user: result.user,
    });
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
};
