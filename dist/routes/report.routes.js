"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const report_controller_1 = require("../controllers/report.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const reportRouter = (0, express_1.Router)();
reportRouter.get("/", auth_middleware_1.authMiddleware, report_controller_1.getReportsController);
reportRouter.post("/", auth_middleware_1.authMiddleware, report_controller_1.createReportController);
reportRouter.put("/:id", auth_middleware_1.authMiddleware, report_controller_1.updateReportController);
reportRouter.delete("/:id", auth_middleware_1.authMiddleware, report_controller_1.deleteReportController);
exports.default = reportRouter;
//# sourceMappingURL=report.routes.js.map