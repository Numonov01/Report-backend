"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jwt_1 = require("../utils/jwt");
const json_db_1 = require("../utils/json-db");
const loginService = async ({ email, password }) => {
    const db = await (0, json_db_1.readDb)();
    const user = db.users.find((dbUser) => dbUser.email === email);
    if (!user) {
        throw new Error("Invalid credentials");
    }
    const passwordMatch = await bcrypt_1.default.compare(password, user.password);
    if (!passwordMatch) {
        throw new Error("Invalid credentials");
    }
    const token = (0, jwt_1.signToken)({
        userId: user.id,
        role: user.role,
    });
    return {
        token,
        role: user.role,
        user: {
            id: user.id,
            fullName: user.fullName,
            role: user.role,
            phone: user.phone,
            workPlace: user.workPlace,
            email: user.email,
            status: user.status,
            createdAt: user.createdAt,
        },
    };
};
exports.loginService = loginService;
//# sourceMappingURL=auth.service.js.map