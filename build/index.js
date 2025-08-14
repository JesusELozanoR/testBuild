"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const body_parser_1 = __importDefault(require("body-parser"));
const express_1 = __importDefault(require("express"));
const morgan_1 = __importDefault(require("morgan"));
const cors_1 = __importDefault(require("cors"));
const environment_1 = require("./environments/environment");
const qr_routes_1 = __importDefault(require("./routes/qr.routes"));
const manage_conexion_service_1 = __importDefault(require("./services/manage-conexion.service"));
const dictionary_utils_1 = __importDefault(require("./dictionary.utils"));
let https = require('https');
let http = require('http');
class Api {
    constructor() {
        this.app = (0, express_1.default)();
        this.config();
        this.routes();
    }
    routes() {
        this.app.use("/api/whatsapp/qr", qr_routes_1.default);
    }
    config() {
        this.app.set('port', process.env.PORT || 4000);
        this.app.use((0, morgan_1.default)('dev'));
        this.app.use((0, cors_1.default)());
        this.app.use(express_1.default.json({ limit: '50mb' }));
        this.app.use(body_parser_1.default.json());
        this.app.use(express_1.default.urlencoded({ extended: false }));
        this.app.use(express_1.default.static("files"));
    }
    start() {
        if (environment_1.environment.production === true) {
            https = https.createServer(environment_1.environment.credentials, this.app);
            https.listen(4001);
            console.log('Server on port', '4001');
            console.log('Deployment version: ' + dictionary_utils_1.default.version);
        }
        else {
            http = http.createServer(this.app);
            http.listen(4000, () => {
                console.log('HTTP Server on port 4000');
                console.log('Deployment version: ' + dictionary_utils_1.default.version);
            });
        }
        manage_conexion_service_1.default.Reconection();
    }
}
const api = new Api();
api.start();
