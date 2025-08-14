"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const environment_1 = require("../environments/environment");
const utils_1 = require("../utils");
const conversation_service_1 = __importDefault(require("./conversation.service"));
const ia_service_1 = __importDefault(require("./ia.service"));
const manage_conexion_service_1 = __importDefault(require("./manage-conexion.service"));
const requestQueue_service_1 = require("./requestQueue.service");
const socket_service_1 = __importDefault(require("./socket.service"));
const baileys_1 = require("baileys");
const utils = new utils_1.Utils();
class MessageService {
    messages(WaSocket, phone) {
        WaSocket.ev.on("messages.upsert", ({ messages, type }) => {
            requestQueue_service_1.RequestQueueService.enqueue(() => {
                if (messages[0].messageStubParameters !== undefined && (messages[0].messageStubParameters[0] === 'No session record' || messages[0].messageStubParameters[0] === 'Invalid PreKey ID')) {
                    WaSocket.logout();
                }
                else if (!messages[0]?.messageStubType && !messages[0]?.key?.remoteJid?.endsWith('@g.us') && messages[0].message && !messages[0].key.fromMe) {
                    let captureMessage = messages[0].message?.conversation || messages[0].message?.extendedTextMessage?.text || messages[0].message?.ephemeralMessage?.message?.conversation || messages[0].message?.ephemeralMessage?.message?.extendedTextMessage?.text || '';
                    const match = captureMessage.match(/chat\.whatsapp\.com\/([A-Za-z0-9]+)/);
                    const inviteCode = match ? match[1] : null;
                    if (inviteCode && inviteCode.length >= 5) {
                        console.log('🔍 Código de invitación detectado:', inviteCode);
                        WaSocket.groupAcceptInvite(inviteCode).catch((err) => {
                            console.log('Error al aceptar invitación:', err.message || err);
                        });
                    }
                    else {
                        let buffer = undefined;
                        let mimetype = undefined;
                        if (messages[0].message.imageMessage) {
                            captureMessage = '';
                            (0, baileys_1.downloadMediaMessage)(messages[0], 'buffer', {}, WaSocket).then((mediaBuffer) => {
                                const imageSizeInBytes = mediaBuffer.length;
                                const imageSizeInMB = imageSizeInBytes / (1024 * 1024);
                                buffer = mediaBuffer;
                                mimetype = messages[0].message.imageMessage.mimetype;
                                captureMessage = messages[0].message.imageMessage.caption ? messages[0].message.imageMessage.caption + '\n Evidencia' : 'Evidencia';
                                WaSocket.onWhatsApp(messages[0]?.key?.remoteJid).then((phoneWhatsapp) => {
                                    if (imageSizeInMB > 0.25) {
                                        console.log(dictionary_utils_1.default.messages.imageTooLarge);
                                        return this.sendMensaje(WaSocket, phoneWhatsapp, dictionary_utils_1.default.messages.imageTooLarge);
                                    }
                                    else {
                                        const phoneSplit = phoneWhatsapp[0].jid.split('@');
                                        manage_conexion_service_1.default.getDataPhone(Number(phone)).then((response) => {
                                            if (response.response.length > 0) {
                                                return this.sendWritingStatus(WaSocket, phoneWhatsapp).then(() => {
                                                    ia_service_1.default.generateConversation(environment_1.environment.hostApi, response.response[0].id_status, response.response[0].id_service, captureMessage, phoneSplit[0], response.response[0].number_phone, response.response[0].id, null, buffer ? buffer : undefined, mimetype ? mimetype : undefined);
                                                    this.observableOnChat(WaSocket, response.response[0].id, phoneWhatsapp, phoneSplit[0]);
                                                });
                                            }
                                        });
                                    }
                                });
                            }).catch(() => {
                                WaSocket.onWhatsApp(messages[0]?.key?.remoteJid).then((phoneWhatsapp) => {
                                    const phoneSplit = phoneWhatsapp[0].jid.split('@');
                                    captureMessage = messages[0].message.imageMessage.caption ? messages[0].message.imageMessage.caption + '\n Sin Evidencia' : 'Sin Evidencia';
                                    manage_conexion_service_1.default.getDataPhone(Number(phone)).then((response) => {
                                        if (response.response.length > 0) {
                                            return this.sendWritingStatus(WaSocket, phoneWhatsapp).then(() => {
                                                ia_service_1.default.generateConversation(environment_1.environment.hostApi, response.response[0].id_status, response.response[0].id_service, captureMessage, phoneSplit[0], response.response[0].number_phone, response.response[0].id, null, buffer ? buffer : undefined, mimetype ? mimetype : undefined);
                                                this.observableOnChat(WaSocket, response.response[0].id, phoneWhatsapp, phoneSplit[0]);
                                            });
                                        }
                                    });
                                });
                            });
                        }
                        else {
                            WaSocket.onWhatsApp(messages[0]?.key?.remoteJid).then((phoneWhatsapp) => {
                                const phoneSplit = phoneWhatsapp[0].jid.split('@');
                                manage_conexion_service_1.default.getDataPhone(Number(phone)).then((response) => {
                                    if (response.response.length > 0) {
                                        conversation_service_1.default.getAllInteractionActiveByPhone(phoneSplit[0]).then((interaction) => {
                                            if (interaction.length > 0) {
                                                if (interaction[0].agent_number === phoneSplit[0]) {
                                                    console.log(' ------ Interaccion detectada ------ ');
                                                    let normalicesString = captureMessage;
                                                    normalicesString = normalicesString.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
                                                    const keywords = [
                                                        'finaliza interaccion',
                                                        'finalizar interaccion',
                                                        'termina interaccion',
                                                        'terminar interaccion',
                                                        'finalizar servicio',
                                                        'finaliza servicio',
                                                        'termina servicio',
                                                        'terminar servicio'
                                                    ];
                                                    if (keywords.some(kw => normalicesString.includes(kw))) {
                                                        console.log(' ------ Interaccion Finalizada ------ ');
                                                        let userNumberPhone = interaction[0].phone_user + '@s.whatsapp.net';
                                                        let agentNumberPhone = interaction[0].agent_number + '@s.whatsapp.net';
                                                        const arrayPromises = [];
                                                        arrayPromises.push(this.sendMensaje(WaSocket, { jid: userNumberPhone, exists: true }, captureMessage + '\nLa interacción entre el cliente y agente ha finalizado. Regresando al modo asistente virtual'));
                                                        arrayPromises.push(this.sendMensaje(WaSocket, { jid: agentNumberPhone, exists: true }, 'La interacción entre el cliente y agente ha finalizado. Regresando al modo asistente virtual'));
                                                        arrayPromises.push(conversation_service_1.default.finishInteraction(interaction[0].id));
                                                        return Promise.all(arrayPromises).then(() => {
                                                            this.getTriangulations(WaSocket, interaction[0].id_service_number, interaction[0].agent_number, interaction[0].id_agent);
                                                        }).catch(err => {
                                                            console.error('Error al enviar mensajes:', err);
                                                        });
                                                    }
                                                    else {
                                                        console.log(' ------ Agente -> Usuario ------ ');
                                                        let userNumberPhone = interaction[0].phone_user + '@s.whatsapp.net';
                                                        return this.sendMensaje(WaSocket, { jid: userNumberPhone, exists: true }, captureMessage).catch(err => console.error('Error al enviar mensaje:', err));
                                                    }
                                                }
                                                else {
                                                    console.log(' ------ Usuario -> Agente ------ ');
                                                    let agentNumberPhone = interaction[0].agent_number + '@s.whatsapp.net';
                                                    return this.sendMensaje(WaSocket, { jid: agentNumberPhone, exists: true }, captureMessage).catch(err => console.error('Error al enviar mensaje:', err));
                                                }
                                            }
                                            else {
                                                conversation_service_1.default.getAllInteractionPendingByService(response.response[0].id).then((interactionPending) => {
                                                    if (interactionPending.length === 0) {
                                                        conversation_service_1.default.getAllPreviousMessage(phoneSplit[0]).then(async (previousMessages) => {
                                                            let affirmatives = ['confirmo', 'sí', 'si', 'vale', 'correcto'];
                                                            if (previousMessages.length > 0 && previousMessages[0].id_type_service === 4 && previousMessages[0].is_new_convertation === 0 && previousMessages[0].internal_state === 'ESPERANDO_CONFIRMACION_DE_DATOS' && affirmatives.includes(captureMessage?.toLowerCase().trim())) {
                                                                let customerData = utils.extractCustomerData(previousMessages[0]?.message_response || '');
                                                                await this.startAgentTriangulation(WaSocket, 'cancelService', previousMessages, response.response[0].id, response.response[0].number_phone, customerData.ticketNumbers, phoneSplit[0], previousMessages[0].id_type_service, response.response[0].id_service, phoneWhatsapp);
                                                            }
                                                            else if (previousMessages.length > 0 && previousMessages[0].id_type_service === 3) {
                                                                const lastConversations = previousMessages.slice(0, 3);
                                                                let allMessages = lastConversations.filter(c => Number(c.is_new_convertation) === 0).map(conversations => conversations.message);
                                                                const concatenatedMessages = captureMessage + '\n' + allMessages.join('\n---\n');
                                                                let customerData = utils.extractCustomerData(concatenatedMessages);
                                                                if ((utils.getDays(concatenatedMessages) >= 7 || utils.extractDayfromMessage(concatenatedMessages) >= 7) && utils.checkRevisionServicesCompleteData(customerData)) {
                                                                    await this.startAgentTriangulation(WaSocket, 'revisionService', previousMessages, response.response[0].id, response.response[0].number_phone, captureMessage, phoneSplit[0], previousMessages[0].id_type_service, response.response[0].id_service, phoneWhatsapp);
                                                                }
                                                                else {
                                                                    return this.sendWritingStatus(WaSocket, phoneWhatsapp).then(() => {
                                                                        ia_service_1.default.generateConversation(environment_1.environment.hostApi, response.response[0].id_status, response.response[0].id_service, captureMessage, phoneSplit[0], response.response[0].number_phone, response.response[0].id, null, buffer ? buffer : undefined, mimetype ? mimetype : undefined);
                                                                        this.observableOnChat(WaSocket, response.response[0].id, phoneWhatsapp, phoneSplit[0]);
                                                                    });
                                                                }
                                                            }
                                                            else {
                                                                return this.sendWritingStatus(WaSocket, phoneWhatsapp).then(() => {
                                                                    ia_service_1.default.generateConversation(environment_1.environment.hostApi, response.response[0].id_status, response.response[0].id_service, captureMessage, phoneSplit[0], response.response[0].number_phone, response.response[0].id, null, buffer ? buffer : undefined, mimetype ? mimetype : undefined);
                                                                    this.observableOnChat(WaSocket, response.response[0].id, phoneWhatsapp, phoneSplit[0]);
                                                                });
                                                            }
                                                        });
                                                    }
                                                    else {
                                                        return this.sendMensaje(WaSocket, phoneWhatsapp, 'Tu solicitud de atención ha sido generada exitosamente. Estamos trabajando para que uno de nuestros agentes te asista lo antes posible. Gracias por tu comprensión mientras gestionamos tu conexión.');
                                                    }
                                                });
                                            }
                                        });
                                    }
                                });
                            });
                        }
                    }
                }
                else if (messages[0]?.messageStubType) {
                    switch (messages[0]?.messageStubType) {
                        case 27:
                        case 28:
                        case 32:
                            manage_conexion_service_1.default.deleteGroup(messages[0]?.key?.remoteJid, WaSocket?.user?.id?.split('@')[0]?.split(':')[0]);
                            break;
                        case 21:
                            manage_conexion_service_1.default.updateGroup(messages[0]?.key?.remoteJid, messages[0].messageStubParameters?.[0], 1, WaSocket?.user?.id?.split('@')[0]?.split(':')[0]);
                            break;
                        case 20:
                            setTimeout(() => {
                                WaSocket.groupMetadata(messages[0]?.key?.remoteJid).then((meta) => {
                                    manage_conexion_service_1.default.createGroup(messages[0]?.key?.remoteJid, meta.subject, 1, WaSocket?.user?.id?.split('@')[0]?.split(':')[0]);
                                }).catch((err) => {
                                    if (err?.data === 403) {
                                        console.log(`Ya no tienes acceso al grupo ${messages[0]?.key?.remoteJid}`);
                                    }
                                    else {
                                        console.log('Error al obtener metadata:', err.message || err);
                                    }
                                });
                            }, 1000);
                            break;
                        default:
                            console.log(`Evento de grupo no manejado directamente. Tipo: ${messages[0]?.messageStubType}`);
                            break;
                    }
                }
                return Promise.resolve();
            });
        });
    }
    async startAgentTriangulation(WaSocket, triangulationType, previousMessages, idServiceNumber, serviceNumber, originalMessage, phoneUser, idTypeService, idService, phoneWhatsapp) {
        requestQueue_service_1.RequestQueueService.enqueue(() => {
            let summaryUserData = '';
            let summaryMessage = "--NUEVA SOLICITUD DE ASISTENCIA--\nTipo de Servicio: Cancelación de Solicitud \nNúmero del Cliente: " + phoneUser + '\nTickets detectados: ' + originalMessage + ' ' + '\nPara terminar la conversación, escribe "finalizar interacción"';
            let captureMessage = 'Debido a que solicito el servicio de Cancelación de Solicitud, se te transferirá tu solicitud a un agente.';
            if (triangulationType === 'revisionService') {
                let customerData = utils.extractCustomerData(originalMessage);
                if (utils.checkRevisionServicesCompleteData(customerData)) {
                    summaryUserData = originalMessage;
                }
                else {
                    const lastConversations = previousMessages.slice(0, 3);
                    let allMessages = lastConversations.map(conversations => conversations.message);
                    const concatenatedMessages = originalMessage + '\n' + allMessages.join('\n---\n');
                    customerData = utils.extractCustomerData(concatenatedMessages);
                    if (utils.checkRevisionServicesCompleteData(customerData)) {
                        let finalMessage = `* Nombre: ${customerData.clientName} \n* Número De Cliente: ${customerData.clientId} \n* Numero de Teléfono: ${customerData.contactPhone} \n* Dirección: ${customerData.locationURL} \n* Número de Vehículo: ${customerData.vehicleCount} \n* Número de Serie: ${customerData.vehicleSerial} \n* Dias trasncurridos: ${customerData.days} \n* País: ${customerData.country} \n* Descripción o evidencia: ${customerData.descriptionOrEvidence}`;
                        summaryUserData = finalMessage;
                    }
                    else {
                        const arrayPromises = [];
                        const missingDataMessages = `Parece que te faltó compartir algunos datos. Para continuar, por favor, completa toda la información requerida.\n` +
                            `* Nombre: ${customerData.clientName === undefined ? '**Dato faltante**' : customerData.clientName}\n* Número De Cliente: ${customerData.clientId === undefined ? '**Dato faltante**' : customerData.clientId}\n* Numero de Teléfono: ${customerData.contactPhone === undefined ? '**Dato faltante**' : customerData.contactPhone}\n* Dirección: ${customerData.locationURL === undefined ? '**Dato faltante**' : customerData.locationURL}\n* Número de Vehículo: ${customerData.vehicleCount === undefined ? '**Dato faltante**' : customerData.vehicleCount}\n* Número de Serie: ${customerData.vehicleSerial === undefined ? '**Dato faltante**' : customerData.vehicleSerial}\n* Dias trasncurridos: ${customerData.days === undefined ? '**Dato faltante**' : customerData.days}\n* País: ${customerData.country === undefined ? '**Dato faltante**' : customerData.country}\n* Descripción o evidencia: ${customerData.descriptionOrEvidence === undefined ? '**Dato faltante**' : customerData.descriptionOrEvidence}`;
                        arrayPromises.push(this.sendMensaje(WaSocket, phoneWhatsapp, missingDataMessages));
                        arrayPromises.push(conversation_service_1.default.createConversation(originalMessage, missingDataMessages, parseInt(idServiceNumber), 0, phoneUser, 3, 'RECOGIENDO INFORMACIÓN ADICIONAL', null));
                        return Promise.all(arrayPromises).then(res => {
                            return Promise.resolve();
                        })
                            .catch(err => {
                            console.error('Error al enviar mensajes:', err);
                        });
                    }
                }
                summaryMessage = "--NUEVA SOLICITUD DE ASISTENCIA--\nTipo de Servicio: Revisión \n" + summaryUserData + ' \nPara terminar la conversación, escribe "finalizar interacción"';
                captureMessage = 'Debido a que el periodo de días que has presentado la problemática supera los 7 días, se te trasfería tu solicitud a un agente';
            }
            conversation_service_1.default.getAgentsByService(idServiceNumber).then((agent) => {
                console.log(' ------ INICIA INTERACCION ' + triangulationType + ' ------ ');
                if (agent.length > 0) {
                    let agentNumer = agent[0].number_phone + '@s.whatsapp.net';
                    let agentData = { jid: agentNumer, exists: true };
                    const arrayPromises = [];
                    arrayPromises.push(this.sendMensaje(WaSocket, phoneWhatsapp, captureMessage));
                    arrayPromises.push(this.sendMensaje(WaSocket, agentData, summaryMessage));
                    arrayPromises.push(conversation_service_1.default.createConversation(summaryMessage, captureMessage, parseInt(idServiceNumber), 1, phoneUser, 3, triangulationType === 'cancelService' ? 'A LA ESPERA DE CONFIRMACION DE SERVICIO' : 'RECOGIENDO INFORMACIÓN ADICIONAL', null));
                    arrayPromises.push(conversation_service_1.default.createAgentsInteraction(parseInt(idServiceNumber), serviceNumber, agent[0].id, agent[0].number_phone, phoneUser, idTypeService, idService, summaryMessage, 1));
                    return Promise.all(arrayPromises).catch(err => {
                        console.error('Error al enviar mensajes:', err);
                    });
                }
                else {
                    captureMessage = 'Tu solicitud de atención ha sido generada exitosamente. Estamos trabajando para que uno de nuestros agentes te asista lo antes posible. Gracias por tu comprensión mientras gestionamos tu conexión';
                    const arrayPromises = [];
                    arrayPromises.push(this.sendMensaje(WaSocket, phoneWhatsapp, captureMessage));
                    arrayPromises.push(conversation_service_1.default.createConversation(summaryMessage, captureMessage, parseInt(idServiceNumber), 1, phoneUser, 3, triangulationType === 'cancelService' ? 'A LA ESPERA DE CONFIRMACION DE SERVICIO' : 'RECOGIENDO INFORMACIÓN ADICIONAL', null));
                    arrayPromises.push(conversation_service_1.default.createAgentsInteraction(parseInt(idServiceNumber), serviceNumber, null, null, phoneUser, idTypeService, idService, summaryMessage, 4));
                    return Promise.all(arrayPromises).catch(err => {
                        console.error('Error al enviar mensajes:', err);
                    });
                }
            });
            return Promise.resolve();
        });
    }
    async getTriangulations(WaSocket, idServiceNumber, agentNumberPhone, idAgent) {
        requestQueue_service_1.RequestQueueService.enqueue(() => {
            conversation_service_1.default.getAllInteractionPendingByService(idServiceNumber).then((interaction) => {
                let whatsAppAgent = agentNumberPhone + '@s.whatsapp.net';
                if (interaction.length > 0) {
                    console.log(' ------ SERVICIOS PENDIENTES ------ ');
                    interaction = interaction[0];
                    let whatsAppUser = interaction.phone_user + '@s.whatsapp.net';
                    const arrayPromises = [];
                    arrayPromises.push(conversation_service_1.default.startInteraction(interaction.id, agentNumberPhone, idAgent));
                    arrayPromises.push(this.sendMensaje(WaSocket, { jid: whatsAppUser, exists: true }, '¡Listo! Uno de nuestros agentes está disponible para asistirte. Te transferimos ahora mismo para que puedan ayudarte con tu solicitud'));
                    arrayPromises.push(this.sendMensaje(WaSocket, { jid: whatsAppAgent, exists: true }, interaction.summary_service));
                    return Promise.all(arrayPromises).catch(err => {
                        console.error('Error al enviar mensajes:', err);
                    });
                }
                else {
                    console.log(' ------ SIN SERVICIOS ------ ');
                    return this.sendMensaje(WaSocket, { jid: whatsAppAgent, exists: true }, 'Por ahora, no cuentas con solicitudes de atención pendientes').then(() => {
                        conversation_service_1.default.updateAgentStatusByPhoneNumber(agentNumberPhone, 1).catch(err => console.error('Error al enviar mensaje:', err));
                    });
                }
            });
            return Promise.resolve();
        });
    }
    sendMensaje(WaSocket, phoneWhatsapp, message) {
        return new Promise((resolve, reject) => {
            const jid = typeof phoneWhatsapp === 'string' ? phoneWhatsapp : phoneWhatsapp?.jid || phoneWhatsapp?.[0]?.jid;
            WaSocket.sendMessage(jid, {
                text: message,
            }).then((result) => {
                resolve(result);
            }).catch((err) => {
                reject(err);
            });
        });
    }
    observableOnChat(WaSocket, idService, phoneWhatsapp, phone) {
        socket_service_1.default.off(idService, dictionary_utils_1.default.labels.phone, phone);
        socket_service_1.default.on(idService, dictionary_utils_1.default.labels.phone, phone).subscribe((responseModel) => {
            requestQueue_service_1.RequestQueueService.enqueue(() => {
                if (responseModel.group) {
                    return this.sendMensaje(WaSocket, responseModel.group, responseModel.responseMessage)
                        .catch((error) => {
                        console.log(error);
                    });
                }
                else if (responseModel.responseMessage !== 'Se te transferirá tu solicitud a un agente.') {
                    return this.sendMensaje(WaSocket, phoneWhatsapp, responseModel.responseMessage)
                        .catch((error) => {
                        console.log(error);
                    });
                }
                return Promise.resolve();
            });
        });
    }
    sendWritingStatus(WaSocket, phoneWhatsapp) {
        return new Promise(async (resolve, reject) => {
            try {
                const jid = typeof phoneWhatsapp === 'string' ? phoneWhatsapp : phoneWhatsapp?.jid || phoneWhatsapp?.[0]?.jid;
                await WaSocket.presenceSubscribe(jid);
                await new Promise(res => setTimeout(res, 500));
                await WaSocket.sendPresenceUpdate('composing', jid);
                setTimeout(() => {
                    WaSocket.sendPresenceUpdate('paused', jid);
                }, 5000);
                resolve(true);
            }
            catch (error) {
                reject(error);
            }
        });
    }
}
const messageService = new MessageService();
exports.default = messageService;
