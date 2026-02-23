"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const account_routes_1 = __importDefault(require("./account.routes"));
const auth_routes_1 = __importDefault(require("./auth.routes"));
const instrument_routes_1 = __importDefault(require("./instrument.routes"));
const report_routes_1 = __importDefault(require("./report.routes"));
const user_routes_1 = __importDefault(require("./user.routes"));
const router = (0, express_1.Router)();
router.use("/auth", auth_routes_1.default);
router.use("/account", account_routes_1.default);
router.use("/users", user_routes_1.default);
router.use("/reports", report_routes_1.default);
router.use("/instruments", instrument_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map