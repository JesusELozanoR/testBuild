"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkJwt = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = __importDefault(require("../config/config"));
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const checkJwt = (req, res, next) => {
    const token = req.headers.auth;
    let jwtPayload;
    try {
        jwtPayload = jsonwebtoken_1.default.verify(token, config_1.default.jwt);
        res.locals.jwtPayload = jwtPayload;
        if (jwtPayload.ext === true) {
            next();
        }
        else if (jwtPayload.version !== dictionary_utils_1.default.version || jwtPayload.userId === '' || jwtPayload.apikey === '') {
            res.status(409).json({ message: 'Unauthorized Credentials' });
        }
        else {
            next();
        }
    }
    catch (err) {
        res.status(401).json({ message: 'Unauthorized' });
    }
};
exports.checkJwt = checkJwt;
