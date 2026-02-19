"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const routes_1 = __importDefault(require("./routes"));
const error_middleware_1 = require("./middlewares/error.middleware");
const env_1 = require("./utils/env");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use("/uploads", express_1.default.static(path_1.default.resolve(process.cwd(), "uploads")));
app.get("/", (req, res) => {
    res.send("Backend TypeScript bilan ishlayapti");
});
app.use("/", routes_1.default);
app.use(error_middleware_1.errorMiddleware);
app.listen(env_1.env.port, () => {
    console.log(`Server: http://localhost:${env_1.env.port}`);
});
//# sourceMappingURL=index.js.map