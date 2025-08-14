"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const environment_1 = require("../environments/environment");
const utils_1 = require("../utils");
const utils = new utils_1.Utils();
class ConversationService {
    constructor() {
        this.hostApi = environment_1.environment.hostApi;
    }
    async getAgentsByService(idService) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                fetch(`${this.hostApi}/api/agents/getAll/active/byService/toInteraction/${idService}`, {
                    method: 'GET',
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async createAgentsInteraction(idServiceNumber, serviceNumber, idAgent, agentNumber, clientNumber, idTypeService, idService, summaryMessage, idInteractionStatus) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                const body = {
                    idServiceNumber,
                    serviceNumber,
                    idAgent,
                    agentNumber,
                    clientNumber,
                    idTypeService,
                    idService,
                    summaryMessage,
                    idInteractionStatus
                };
                fetch(`${this.hostApi}/api/agentInteraction/create`, {
                    method: 'POST',
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async createConversation(userMessage, responseMessage, idPhoneService, isNewConversation, phoneUser, idTypeService, internalState, evidence) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                const body = {
                    userMessage,
                    responseMessage,
                    idPhoneService,
                    isNewConversation,
                    phoneUser,
                    idTypeService,
                    internalState,
                    evidence
                };
                fetch(`${this.hostApi}/api/conversations/create`, {
                    method: 'POST',
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async getAllInteractionActiveByPhone(numberPhone) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                fetch(`${this.hostApi}/api/agentInteraction/getAll/active/byNumberPhone/${numberPhone}`, {
                    method: 'GET',
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async getAllInteractionPendingByService(idServiceNumber) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                fetch(`${this.hostApi}/api/agentInteraction/getAll/pending/byService/${idServiceNumber}`, {
                    method: 'GET',
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async finishInteraction(idInteraction) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                fetch(`${this.hostApi}/api/agentInteraction/update/finishInteraction/${idInteraction}`, {
                    method: 'PUT',
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async startInteraction(idInteraction, agentNumberPhone, idAgent) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                const body = {
                    agentNumberPhone,
                    idAgent
                };
                fetch(`${this.hostApi}/api/agentInteraction/update/startInteraction/${idInteraction}`, {
                    method: 'PUT',
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async getAllPreviousMessage(phoneUser) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                fetch(`${this.hostApi}/api/conversations/getConvertation/byNumberPhone/${phoneUser}`, {
                    method: 'GET',
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    async updateAgentStatusByPhoneNumber(agentNumberPhone, idStatus) {
        return this.authenticate().then((token) => {
            return new Promise((resolve, reject) => {
                fetch(`${this.hostApi}/api/agents/update/status/byPhoneNumber/${agentNumberPhone}&${idStatus}`, {
                    method: 'PUT',
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((res) => {
                    res.json().then(result => {
                        resolve(result.response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((err) => {
                    console.log(err);
                    reject(err);
                });
            });
        });
    }
    authenticate() {
        return new Promise((resolve, reject) => {
            fetch(this.hostApi + '/api/users/signin/fromApi', {
                method: 'POST', body: JSON.stringify({ "email": environment_1.environment.email, "password": environment_1.environment.password }), headers: {
                    accept: "application/json",
                    "Content-Type": "application/json",
                }
            }).then((res) => {
                res.json().then(result => resolve(result.response.token)).catch((error) => {
                    reject(error);
                });
            }).catch((err) => {
                console.log(err);
                reject(err);
            });
        });
    }
    ;
}
const conversationService = new ConversationService();
exports.default = conversationService;
