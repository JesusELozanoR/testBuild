"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Utils = void 0;
const dictionary_utils_1 = __importDefault(require("./dictionary.utils"));
const response_model_1 = require("./models/response.model");
class Utils {
    constructor() { }
    response(description, response, error) {
        const responseModel = new response_model_1.ResponseModel();
        responseModel.date = new Date().toDateString();
        responseModel.description = description;
        responseModel.response = response;
        if (error === true) {
            responseModel.message = 'error';
        }
        return responseModel;
    }
    generateURL(type, id) {
        let newPath = '';
        switch (type) {
            case dictionary_utils_1.default.session.saveAuth:
                newPath = "./session_auth_info/wf/uuid/" + id;
                break;
            case dictionary_utils_1.default.session.getAuth:
                newPath = "./session_auth_info/wf/uuid/" + id;
                break;
            case dictionary_utils_1.default.session.deleteFolder:
                newPath = "./session_auth_info/wf/uuid/" + id;
                break;
        }
        return newPath;
    }
    getDays(rawText) {
        const normalized = rawText.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^\s*[*•-]\s*/mg, '');
        const directPattern = /(?:^|\n)\s*(?:dias(?:\s+transcurridos(?:\s+desde\s+que\s+se\s+presento\s+la\s+problematica)?)?)[\s:=-]+(\d+)/i;
        let match = normalized.match(directPattern);
        if (match) {
            return Number(match[1]);
        }
        const invertedPattern = /(\d+)\s*-?\s*dias\b/i;
        match = normalized.match(invertedPattern);
        if (match) {
            return Number(match[1]);
        }
        return 0;
    }
    extractDayfromMessage(responseMessage) {
        responseMessage = responseMessage.replace(/\*/g, '');
        responseMessage = responseMessage.replace(/[\u200B-\u200D\uFEFF\u2060]/g, '').replace(/^\s*[-–—•·●▪*]+\s*/, '').trim();        

const normalizedMsg = responseMessage.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^\s*[*•-]\s*/mg, '');
        const fieldMap = {
            days: ['días transcurridos desde que se presentó la problemática', 'dias', 'días', 'dias transcurridos', 'días transcurridos']
        };
        const patterns = [];
        Object.entries(fieldMap).forEach(([key, aliases]) => {
            aliases
                .map(alias => alias.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
                .sort((a, b) => b.length - a.length)
                .forEach(aliasNorm => {
                const esc = aliasNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                patterns.push({
                    key: key,
                    re: new RegExp(`^\\s*${esc}\\s*[:=\\-]?\\s*(\\d+)(?:[\\.,]?\\s*$)`, 'i')
                });
            });
        });
        let days = null;
        for (let line of normalizedMsg.split(/\r?\n/)) {
            line = line.trim();
            if (!line)
                continue;
            const rev = line.match(/^(\d+)\s*-?\s*dias\b/i);
            if (rev) {
                days = parseInt(rev[1], 10);
                break;
            }
            let matched = false;
            for (const { re } of patterns) {
                const m = line.match(re);
                if (m) {
                    days = parseInt(m[1], 10);
                    matched = true;
                    break;
                }
            }
            if (matched)
                break;
        }
        return days ?? 0;
    }
    extractCustomerData(responseMessage) {
        responseMessage = responseMessage.replace(/\*/g, '\n').replace(/\-/g, '');
        responseMessage = responseMessage.replace(/[\u200B-\u200D\uFEFF\u2060]/g, '').replace(/^\s*[-–—•·●▪*]+\s*/, '').trim();
        const fieldMap = {
            clientName: ['nombre completo', 'nombre', 'Nombre', 'Nombre completo'],
            clientId: ['número de cliente', 'cliente', 'numero de cliente', 'Número de cliente'],
            contactPhone: [
                'teléfono', 'contacto', 'Teléfono', 'Telefono',
                'número de teléfono o contacto', 'Número de contacto',
                'número de contacto', 'Número de teléfono'
            ],
            vehicleCount: [
                'número del vehículo', 'número del vehiculo', 'número del vehiculos', 'Numero de vehículo',
                'número de vehículos', 'numero de vehiculos', 'Número de vehículo', 'Número del vehículo (Placa, matrícula, económico, patente)',
                'Número del vehículo', 'Número del vehículo (Placa, matrícula, económico, patente)', 'numero de vehiculo',
            ],
            locationURL: [
                'ubicación', 'dirección física', 'direccion fisica', 'dirección',
                'dirección física del vehículo', 'dirección física del vehiculo',
                'Dirección física del vehículo', 'direccion', 'Dirección', 'Direccion',
            ],
            vehicleSerial: [
                'número de serie', 'numero de serie', 'serie de los dispositivos', 'dispositivo', 'Nunero de serie',
                'Números de serie', 'números de serie', 'numeros de serie',
                'Numero de serie de los dispositivos a los que requiere hacer servicio',
                'numero de serie de los dispositivos a los que requiere hacer servicio',
                'número de serie de los dispositivos',
                'Número de serie de los dispositivos a los que requiere hacer servicio',
                'número de serie de los dispositivos a los que requiere hacer servicio'
            ],
            uninstallationVehicles: [
                'Vehículo(s) desinstalado(s) (sí/no)', 'vehículo desinstalado (sí/no)',
                'vehículo desinstalado', 'vehículos desinstalados',
                'vehículos desinstalados (sí/no)',
                'Vehículo(s) desinstalado(s)'
            ],
            descriptionOrEvidence: [
                'Descripción o evidencia', 'evidencia', 'evidencia o descripción',
                'Descripción o evidencia del problema', 'evidencia del problema',
                'Descripcion o evidencia',
                'Descripción', 'Descripcion:'
            ],
            days: ['días transcurridos desde que se presentó la problemática', 'dias', 'días', 'Días trasncurridos', 'días trasncurridos', 'Días transcurridos desde que se presentó la problemática', 'dias transcurridos'],
            country: ['país', 'pais', 'País'],
            dates: ['Opciones de fecha y hora para tu servicio', 'opciones de fecha y hora para tu servicio',
                'fechas', 'fecha y hora', 'fecha y hora del servicio', 'Fecha y hora'],
            ticketNumbers: [
                'número de ticket(s)', 'número de ticket', 'tickets', 'ticket(s)',
                'número de tickets', 'Número de ticket(s)', 'Número de ticket'
            ]
        };
        const patterns = [];
        Object.entries(fieldMap).forEach(([key, aliases]) => {
            aliases.slice().sort((a, b) => b.length - a.length).forEach(alias => {
                const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                patterns.push({
                    key: key,
                    re: new RegExp(`^\\s*[-–—•]*\\s*${esc}\\s*[:\\-]?\\s*(.+?)(?:[\\.,]?\\s*$)`, 'i')
                });
            });
        });
        let result = {};
        let currentKey = null;
        for (let line of responseMessage.split(/\r?\n/)) {
            line = line.trim();
            if (!line)
                continue;

            {
                const mDays = line.match(/^(?:hace\s+)?(\d+)\s*d[ií]as?\b/i);
                if (mDays) {
                    result.days = parseInt(mDays[1], 10);
                    currentKey = 'days';
                    continue;
                }
            }
            let matched = false;
            for (const { key, re } of patterns) {
                const m = line.match(re);
                if (m) {
                    currentKey = key;
                    let val = m[1].trim();
                    val = val.replace(/[.,]$/, '');
                    if (key === 'ticketNumbers') {
                        result[key] = val
                            .split(/,|\s+y\s+/i)
                            .map(t => t.trim())
                            .filter(t => t.length > 0);
                    }
                    else {
                        result[key] = val;
                    }
                    matched = true;
                    break;
                }
            }
            if (matched)
                continue;
            if (currentKey) {
                const extra = line.replace(/[.,]$/, '');
                result[currentKey] += ' ' + extra;
            }
        }
        if (result.vehicleCount != null && typeof result.vehicleCount === 'string') {
            const n = parseInt(result.vehicleCount, 10);
            if (!Number.isNaN(n))
                result.vehicleCount = n;
        }
        if (result.days != null) {
            const d = parseInt(String(result.days), 10);
            result.days = Number.isNaN(d) ? result.days : d;
        }
        result = {
            ...result,
            requestDate: this.formatDateISOToReadable(new Date().toISOString())
        };
        return result;
    }
    formatDateISOToReadable(isoDate) {
        const date = new Date(isoDate);
        return date.toLocaleString('es-ES', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    }
    checkRevisionServicesCompleteData(customerData) {
        if (
            customerData.clientId !== undefined &&
            customerData.contactPhone !== undefined &&
            customerData.locationURL !== undefined &&
            customerData.vehicleCount !== undefined &&
            customerData.vehicleSerial !== undefined &&
            customerData.days !== undefined &&
            customerData.country !== undefined) {
            return true;
        }
        return false;
    }
}
exports.Utils = Utils;
