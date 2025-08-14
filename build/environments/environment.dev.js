"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = void 0;
const privateKey = '';
const certificate = '';
exports.environment = {
    production: false,
    credentials: {
        key: privateKey,
        cert: certificate
    },
    host: 'https://localhost:4200/#/',
    hostApi: 'https://61v5gvlz-3000.usw3.devtunnels.ms', //colocar el puerto 3000
    email: 'api.dev.wf@cascadacon.com',
    password: 'api.dev.wf@cascadacon.com',
    socketEndpoint: 'http://localhost:5000/#/',
    hostApiGateway: 'https://krxheh7dpk.execute-api.mx-central-1.amazonaws.com/v1',
    "x-api-key": "1wCazVMxQl82slCWl2Vdk31GnNfAZxtR5AmCnPf8"
};
