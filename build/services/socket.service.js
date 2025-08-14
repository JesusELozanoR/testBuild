"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const rxjs_1 = require("rxjs");
const environment_1 = require("../environments/environment");
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const socket_io_client_1 = require("socket.io-client");
class SocketService {
    constructor() {
        this.socket = (0, socket_io_client_1.io)(environment_1.environment.socketEndpoint, {
            query: ({
                servidor: dictionary_utils_1.default.messages.apiMessageService
            }),
        });
    }
    emitQR(data) {
        this.socket.emit('server', data);
    }
    on(idConection, type, phone) {
        return new rxjs_1.Observable(observer => {
            this.socket.on(this.preFixConnection(type, phone) + idConection, (data) => {
                observer.next(data);
            });
        });
    }
    off(idConection, type, phone) {
        this.socket.off(this.preFixConnection(type, phone) + idConection);
    }
    preFixConnection(prefix, phone) {
        let prefixresponse = '';
        switch (prefix) {
            case dictionary_utils_1.default.labels.phone:
                prefixresponse = 'P-' + phone + '-SP-';
                break;
        }
        return prefixresponse;
    }
}
const socketService = new SocketService();
exports.default = socketService;
