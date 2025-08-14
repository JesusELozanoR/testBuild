"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = void 0;
const fs = require('fs');
const privateKey = fs.readFileSync('/etc/letsencrypt/live/message-qa.iawebfleet.cascadacon.com/privkey.pem', 'utf8');
const certificate = fs.readFileSync('/etc/letsencrypt/live/message-qa.iawebfleet.cascadacon.com/fullchain.pem', 'utf8');
exports.environment = {
    production: true,
    credentials: {
        key: privateKey,
        cert: certificate
    },
    host: 'https://qa.iawebfleet.cascadacon.com/#/',
    hostApi: 'https://api-qa.iawebfleet.cascadacon.com',
    email: 'api.qa.wf@cascadacon.com',
    password: 'api.qa.wf@cascadacon.com',
    socketEndpoint: 'https://socket-qa.iawebfleet.cascadacon.com:5001/',
    hostApiGateway: 'https://7ko5zseswh.execute-api.mx-central-1.amazonaws.com/v1',
    "x-api-key": "HnPFsWpHt27yTa4WWUNbvaXS2AI03kVT5J5RR0Ht"
};
