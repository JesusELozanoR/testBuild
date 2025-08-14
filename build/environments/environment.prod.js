"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.environment = void 0;
const fs = require('fs');
const privateKey = fs.readFileSync('/etc/letsencrypt/live/messages.iawebfleet.cascadacon.com/privkey.pem', 'utf8');
const certificate = fs.readFileSync('/etc/letsencrypt/live/messages.iawebfleet.cascadacon.com/fullchain.pem', 'utf8');
exports.environment = {
    production: true,
    credentials: {
        key: privateKey,
        cert: certificate
    },
    host: 'https://iawebfleet.cascadacon.com/#/',
    hostApi: 'https://api.iawebfleet.cascadacon.com',
    email: 'api.prod.wf@cascadacon.com',
    password: 'api.prod.wf@cascadacon.com',
    socketEndpoint: 'https://socket.iawebfleet.cascadacon.com:5001/',
    hostApiGateway: 'https://4b3sb5myi0.execute-api.mx-central-1.amazonaws.com/v1',
    "x-api-key": "9aJtLM1MFdaehqK8geCE6QkMZQvbyRL6Ll3On2F0"
};
