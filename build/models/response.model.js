"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseModel = void 0;
class ResponseModel {
    constructor(date, message, description, response) {
        if (date && message && description && response) {
            this.date = date;
            this.message = message;
            this.description = description;
            this.response = response;
        }
        else {
            date = '';
            message = 'ok';
            description = '';
            response = '';
        }
    }
}
exports.ResponseModel = ResponseModel;
