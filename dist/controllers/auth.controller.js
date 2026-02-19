"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginController = void 0;
const auth_service_1 = require("../services/auth.service");
const loginController = async (req, res) => {
    const { email, identifier, password } = req.body;
    const resolvedEmail = email || identifier;
    if (!resolvedEmail || !password) {
        return res.status(400).json({ message: "email va password majburiy" });
    }
    try {
        const result = await (0, auth_service_1.loginService)({ email: resolvedEmail, password });
        return res.status(200).json(result);
    }
    catch {
        return res.status(401).json({ message: "Invalid credentials" });
    }
};
exports.loginController = loginController;
//# sourceMappingURL=auth.controller.js.map