import { Router } from "express";
import accountRouter from "./account.routes";
import authRouter from "./auth.routes";
import reportRouter from "./report.routes";
import userRouter from "./user.routes";

const router = Router();

router.use("/auth", authRouter);
router.use("/account", accountRouter);
router.use("/users", userRouter);
router.use("/reports", reportRouter);

export default router;
