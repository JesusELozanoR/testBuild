"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const utils_1 = require("../utils");
const qr_connection_service_1 = __importDefault(require("../services/qr-connection.service"));
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const delete_service_1 = __importDefault(require("../services/delete.service"));
const utils = new utils_1.Utils();
class QrController {
    async create(req, res) {
        const descriptionRequest = 'qr[create]';
        const uuid = req.body?.conexionModel?.data?.uuid;
        const numberPhone = req.body?.conexionModel?.data?.numberPhone;
        const idStatus = req.body.conexionModel.data.statusModel.id;
        const idService = req.body.conexionModel.data.serviceModel.id;
        const createdBy = req.body?.conexionModel?.data?.createdBy;
        const idCompany = req.body?.conexionModel.data.companyModel.id;
        const saveUrlAuth = utils.generateURL(dictionary_utils_1.default.session.saveAuth, uuid);
        qr_connection_service_1.default.connectToWhatsApp(saveUrlAuth, uuid, numberPhone, idStatus, idService, createdBy, idCompany);
        res.json(utils.response(descriptionRequest, "Generandose", false));
    }
    async deleteFolder(req, res) {
        const descriptionRequest = 'qr[delete]';
        const { uuid } = req.body;
        const saveUrlAuth = utils.generateURL(dictionary_utils_1.default.session.deleteFolder, uuid);
        delete_service_1.default.deleteFile(saveUrlAuth);
        res.json(utils.response(descriptionRequest, "Eliminandose", false));
    }
}
const qrController = new QrController();
exports.default = qrController;
