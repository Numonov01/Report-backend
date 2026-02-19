import { Router } from "express";
import {
  createReportController,
  deleteReportController,
  getReportsController,
  updateReportController,
} from "../controllers/report.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const reportRouter = Router();

reportRouter.get("/", authMiddleware, getReportsController);
reportRouter.post("/", authMiddleware, createReportController);
reportRouter.put("/:id", authMiddleware, updateReportController);
reportRouter.delete("/:id", authMiddleware, deleteReportController);

export default reportRouter;
