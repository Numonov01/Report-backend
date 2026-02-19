"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const role_middleware_1 = require("../middlewares/role.middleware");
const userRouter = (0, express_1.Router)();
userRouter.use(auth_middleware_1.authMiddleware, (0, role_middleware_1.roleMiddleware)(["admin"]));
userRouter.get("/", user_controller_1.getUsersController);
userRouter.post("/", user_controller_1.createUserController);
userRouter.put("/:id", user_controller_1.updateUserController);
userRouter.delete("/:id", user_controller_1.deleteUserController);
exports.default = userRouter;
//# sourceMappingURL=user.routes.js.map