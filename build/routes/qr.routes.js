"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const qr_controller_1 = __importDefault(require("../controllers/qr.controller"));
const jwt_1 = require("../middleware/jwt");
class QrRoutes {
    constructor() {
        this.router = (0, express_1.Router)();
        this.config();
    }
    config() {
        this.router.post('/create', [jwt_1.checkJwt], qr_controller_1.default.create);
        this.router.delete('/deleteFolder', [jwt_1.checkJwt], qr_controller_1.default.deleteFolder);
    }
}
const qrRoutes = new QrRoutes();
exports.default = qrRoutes.router;
