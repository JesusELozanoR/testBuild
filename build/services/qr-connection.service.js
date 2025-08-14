"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QrConnectionService = void 0;
const pino_1 = __importDefault(require("pino"));
const baileys_1 = __importStar(require("baileys"));
const conection_update_service_1 = __importDefault(require("./conection-update.service"));
class QrConnectionService {
    connectToWhatsApp(saveUrlAuth, uuid, phone, idStatus, idService, createdBy, idCompany) {
        (0, baileys_1.useMultiFileAuthState)(saveUrlAuth).then((res) => {
            let WaSocket;
            WaSocket = (0, baileys_1.default)({
                browser: baileys_1.Browsers.windows("WebFleet"),
                logger: (0, pino_1.default)({ level: "silent" }),
                auth: res.state,
                connectTimeoutMs: undefined,
                defaultQueryTimeoutMs: undefined,
            });
            conection_update_service_1.default.createQr(WaSocket, saveUrlAuth, uuid, phone, idStatus, idService, createdBy, idCompany);
            WaSocket.ev.on("creds.update", res.saveCreds);
        });
    }
}
exports.QrConnectionService = QrConnectionService;
const qrConnectionService = new QrConnectionService();
exports.default = qrConnectionService;
