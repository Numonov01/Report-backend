"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const instrument_controller_1 = require("../controllers/instrument.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const upload_middleware_1 = require("../middlewares/upload.middleware");
const instrumentRouter = (0, express_1.Router)();
instrumentRouter.use(auth_middleware_1.authMiddleware);
instrumentRouter.get("/", instrument_controller_1.getInstrumentsController);
instrumentRouter.get("/:id", instrument_controller_1.getInstrumentByIdController);
instrumentRouter.post("/", upload_middleware_1.instrumentUpload.array("images", 10), instrument_controller_1.createInstrumentController);
instrumentRouter.put("/:id", upload_middleware_1.instrumentUpload.array("images", 10), instrument_controller_1.updateInstrumentController);
instrumentRouter.delete("/:id", instrument_controller_1.deleteInstrumentController);
exports.default = instrumentRouter;
//# sourceMappingURL=instrument.routes.js.map