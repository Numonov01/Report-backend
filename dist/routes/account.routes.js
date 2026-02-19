"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const account_controller_1 = require("../controllers/account.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const upload_middleware_1 = require("../middlewares/upload.middleware");
const accountRouter = (0, express_1.Router)();
accountRouter.use(auth_middleware_1.authMiddleware);
accountRouter.get("/me", account_controller_1.getMyAccountController);
accountRouter.put("/me", upload_middleware_1.avatarUpload.single("avatar"), account_controller_1.updateMyAccountController);
accountRouter.put("/password", account_controller_1.changeMyPasswordController);
accountRouter.post("/avatar", upload_middleware_1.avatarUpload.single("avatar"), account_controller_1.uploadMyAvatarController);
accountRouter.delete("/avatar", account_controller_1.deleteMyAvatarController);
exports.default = accountRouter;
//# sourceMappingURL=account.routes.js.map