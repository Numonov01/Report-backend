import { Router } from "express";
import {
  changeMyPasswordController,
  deleteMyAvatarController,
  getMyAccountController,
  updateMyAccountController,
  uploadMyAvatarController,
} from "../controllers/account.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { avatarUpload } from "../middlewares/upload.middleware";

const accountRouter = Router();

accountRouter.use(authMiddleware);

accountRouter.get("/me", getMyAccountController);
accountRouter.put(
  "/me",
  avatarUpload.single("avatar"),
  updateMyAccountController,
);
accountRouter.put("/password", changeMyPasswordController);
accountRouter.post(
  "/avatar",
  avatarUpload.single("avatar"),
  uploadMyAvatarController,
);
accountRouter.delete("/avatar", deleteMyAvatarController);

export default accountRouter;
