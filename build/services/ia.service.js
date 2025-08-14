"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const environment_1 = require("../environments/environment");
const manage_conexion_service_1 = __importDefault(require("./manage-conexion.service"));
class IAService {
    constructor() {
        this.basePath = `${environment_1.environment.hostApiGateway}`;
    }
    generateConversation(hostApi, idStatus, idService, question, phone, phoneWhatsappNumberBussines, idPhoneService, idTypeService, buffer, mimetype) {
        return new Promise((resolve, reject) => {
            const body = {
                hostApi: hostApi,
                idService: idService,
                numberPhone: phone,
                question: question,
                phoneWhatsappNumberBussines: phoneWhatsappNumberBussines,
                idPhoneService: idPhoneService,
                idTypeService: null,
                base64: buffer ? buffer.toString('base64') : null,
                mimetype: mimetype ? mimetype : null
            };
            manage_conexion_service_1.default.authenticate().then((token) => {
                fetch(`${this.basePath}/appointment`, {
                    method: "POST",
                    body: JSON.stringify(body),
                    headers: {
                        "x-api-key": environment_1.environment["x-api-key"],
                        accept: 'application/json',
                        'Content-Type': 'application/json',
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result);
                    }).catch((error) => {
                        reject(error);
                    });
                });
            });
        });
    }
}
const iaService = new IAService();
exports.default = iaService;
