import { Router } from "express";
import {
  createInstrumentController,
  deleteInstrumentController,
  getInstrumentByIdController,
  getInstrumentsController,
  updateInstrumentController,
} from "../controllers/instrument.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { instrumentUpload } from "../middlewares/upload.middleware";

const instrumentRouter = Router();

instrumentRouter.use(authMiddleware);

instrumentRouter.get("/", getInstrumentsController);
instrumentRouter.get("/:id", getInstrumentByIdController);
instrumentRouter.post(
  "/",
  instrumentUpload.array("images", 10),
  createInstrumentController,
);
instrumentRouter.put(
  "/:id",
  instrumentUpload.array("images", 10),
  updateInstrumentController,
);
instrumentRouter.delete("/:id", deleteInstrumentController);

export default instrumentRouter;
