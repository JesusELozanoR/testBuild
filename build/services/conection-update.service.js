"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const baileys_1 = require("baileys");
const qrcode_1 = __importDefault(require("qrcode"));
const boom_1 = require("@hapi/boom");
const reconection_service_1 = __importDefault(require("./reconection.service"));
const delete_service_1 = __importDefault(require("./delete.service"));
const message_service_1 = __importDefault(require("./message.service"));
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const socket_service_1 = __importDefault(require("./socket.service"));
const manage_conexion_service_1 = __importDefault(require("./manage-conexion.service"));
class ConectionUpdateService {
    createQr(WaSocket, saveUrlAuth, uuid, phone, idStatus, idService, createdBy, idCompany) {
        WaSocket.ev.on("connection.update", (update) => {
            const { connection, lastDisconnect, qr } = update;
            if (qr) {
                this.generateQrBase64(qr)
                    .then((url) => {
                    socket_service_1.default.emitQR({ connection: 'waiting', url: url, uuid: uuid });
                })
                    .catch(() => {
                    console.log(dictionary_utils_1.default.messages.errorGenerateQr);
                });
            }
            if (connection === 'close' && lastDisconnect?.error?.output?.statusCode === baileys_1.DisconnectReason.restartRequired) {
                console.log(dictionary_utils_1.default.messages.restartRequired);
                manage_conexion_service_1.default.createConexion(uuid, phone, 2, idService, createdBy, idCompany).then((result) => {
                    reconection_service_1.default.reconectToWhatsApp(saveUrlAuth, uuid, phone, idStatus, idService, createdBy, result.response);
                });
            }
            if (connection === 'close' && lastDisconnect?.error?.output?.statusCode === baileys_1.DisconnectReason.timedOut) {
                socket_service_1.default.emitQR({ connection: 'timeout', uuid: uuid, description: dictionary_utils_1.default.messages.qrTimeOut });
            }
        });
    }
    generateQrBase64(qr) {
        return new Promise((resolve, reject) => {
            qrcode_1.default.toDataURL(qr, (err, url) => {
                if (err) {
                    reject(err);
                }
                else {
                    resolve(url);
                }
            });
        });
    }
    conectionUpdate(WaSocket, saveUrlAuth, uuid, phone, idStatus, idService, createdBy, idServiceNumber) {
        WaSocket.ev.on("connection.update", (update) => {
            const { connection, lastDisconnect } = update;
            if (connection === "close") {
                const reason = new boom_1.Boom(lastDisconnect?.error).output?.statusCode;
                switch (reason) {
                    case baileys_1.DisconnectReason.badSession:
                        delete_service_1.default.deleteFile(saveUrlAuth);
                        return WaSocket.logout();
                    case baileys_1.DisconnectReason.connectionClosed:
                        console.log(dictionary_utils_1.default.messages.connectionClosed);
                       	return reconection_service_1.default.reconectToWhatsApp(saveUrlAuth, uuid, phone, idStatus, idService, createdBy);
                    case baileys_1.DisconnectReason.loggedOut:
                        console.log(`${dictionary_utils_1.default.messages.firstloggedOut} ${saveUrlAuth} ${dictionary_utils_1.default.messages.secondloggedOut}`);
                        return manage_conexion_service_1.default.conexionClose(uuid);
                    case baileys_1.DisconnectReason.restartRequired:
                        console.log(dictionary_utils_1.default.messages.restartRequired);
                        return reconection_service_1.default.reconectToWhatsApp(saveUrlAuth, uuid, phone, idStatus, idService, createdBy);
                    case baileys_1.DisconnectReason.timedOut:
                        console.log(`${dictionary_utils_1.default.messages.timedOut} ${saveUrlAuth}`);
                        return reconection_service_1.default.reconectToWhatsApp(saveUrlAuth, uuid, phone, idStatus, idService, createdBy);
                    default:
                        console.log("❗ Razón de desconexión no reconocida. Reintentando conexión...");
                        return reconection_service_1.default.reconectToWhatsApp(saveUrlAuth, uuid, phone, idStatus, idService, createdBy);
                }
            }
            else if (connection === "open") {
                const { user } = WaSocket;
                if (user.name) {
                    console.log(dictionary_utils_1.default.messages.isBusiness);
                    if (phone === '') {
                        manage_conexion_service_1.default.verifyPhoneOnRegister(user.id.split(':')[0]).then((response) => {
                            if (response.response.some((r) => r.id_status === 1 || r.id_status === 2)) {
                                manage_conexion_service_1.default.updateConexion(uuid, user.id.split(':')[0], 3, idService, createdBy);
                                delete_service_1.default.deleteFile(saveUrlAuth);
                                socket_service_1.default.emitQR({ error: 403, description: dictionary_utils_1.default.messages.numberAsRegister, uuid: uuid });
                                WaSocket.logout();
                            }
                            else {
                                manage_conexion_service_1.default.updateConexion(uuid, user.id.split(':')[0], idStatus, idService, createdBy).then(() => {
                                    message_service_1.default.messages(WaSocket, user.id.split(':')[0]);
                                    socket_service_1.default.emitQR({ connection: connection, phone: user.id.split(':')[0], uuid: uuid, idServiceNumber: idServiceNumber });
                                    console.log(dictionary_utils_1.default.messages.conexionOpenTo + WaSocket.user.id);
                                });
                            }
                        });
                    }
                    else {
                        message_service_1.default.messages(WaSocket, phone);
                        console.log(dictionary_utils_1.default.messages.conexionOpenTo + WaSocket.user.id);
                    }
                }
                else {
                    console.log(dictionary_utils_1.default.messages.notBusiness);
                    delete_service_1.default.deleteFile(saveUrlAuth);
                    WaSocket.logout();
                }
            }
        });
    }
}
const conectionUpdateService = new ConectionUpdateService();
exports.default = conectionUpdateService;
