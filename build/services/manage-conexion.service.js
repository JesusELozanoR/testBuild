"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const environment_1 = require("../environments/environment");
const utils_1 = require("../utils");
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const reconection_service_1 = __importDefault(require("./reconection.service"));
const utils = new utils_1.Utils();
class ManageConexionService {
    constructor() {
        this.hostApi = environment_1.environment.hostApi;
    }
    createConexion(uuid, numberPhone, idStatus, idService, createdBy, idCompany) {
        return new Promise((resolve, reject) => {
            const body = {
                uuid: uuid,
                numberPhone: numberPhone,
                idStatus: idStatus,
                idService: idService,
                createdBy: createdBy,
                idCompany: idCompany
            };
            this.authenticate().then((token) => {
                fetch(`${this.hostApi}/api/conexions/create/`, {
                    method: "POST",
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((ConexionResponse) => {
                    ConexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((error) => {
                    reject(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    createGroup(jid, groupName, idStatus, phoneService) {
        return new Promise((resolve, reject) => {
            const body = {
                jid: jid,
                group_name: groupName,
                id_status: idStatus,
                phone_service_number: phoneService
            };
            this.authenticate().then((token) => {
                fetch(`${this.hostApi}/api/groups/create/`, {
                    method: "POST",
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((ConexionResponse) => {
                    ConexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((error) => {
                    reject(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    updateConexion(uuid, numberPhone, idStatus, idService, createdBy) {
        return new Promise((resolve, reject) => {
            const body = {
                uuid: uuid,
                numberPhone: numberPhone,
                idStatus: idStatus,
                idService: idService,
                createdBy: createdBy
            };
            this.authenticate().then((token) => {
                fetch(`${this.hostApi}/api/conexions/update/ByUuid/${uuid}`, {
                    method: "PUT",
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((ConexionResponse) => {
                    ConexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((error) => {
                    reject(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    updateGroup(jid, groupName, idStatus, phoneService) {
        return new Promise((resolve, reject) => {
            const body = {
                jid: jid,
                group_name: groupName,
                id_status: idStatus,
                phone_service_number: phoneService
            };
            this.authenticate().then((token) => {
                fetch(`${this.hostApi}/api/groups/update/Byjid/${jid}`, {
                    method: "PUT",
                    body: JSON.stringify(body),
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((ConexionResponse) => {
                    ConexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((error) => {
                    reject(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    deleteGroup(jid, phoneService) {
        return new Promise((resolve, reject) => {
            this.authenticate().then((token) => {
                fetch(`${this.hostApi}/api/groups/delete/${jid}&${phoneService}`, {
                    method: "DELETE",
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((ConexionResponse) => {
                    ConexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((error) => {
                    reject(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    conexionClose(uuid) {
        return new Promise((resolve, reject) => {
            this.authenticate().then((token) => {
                fetch(`${this.hostApi}/api/conexions/delete/${uuid}`, {
                    method: "DELETE",
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((conexionResponse) => {
                    conexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        reject(error);
                    });
                }).catch((error) => {
                    reject(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    getDataPhone(numberPhone) {
        return new Promise((resolve, reject) => {
            this.authenticate().then((token) => {
                fetch(`${environment_1.environment.hostApi}/api/conexions/getOne/ByPhone/active/${numberPhone}`, {
                    method: "GET",
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((conexionResponse) => {
                    conexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        console.log(error);
                    });
                }).catch((error) => {
                    console.log(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    verifyPhoneOnRegister(numberPhone) {
        return new Promise((resolve, reject) => {
            this.authenticate().then((token) => {
                fetch(`${environment_1.environment.hostApi}/api/conexions/getOne/ByPhone/create/${numberPhone}`, {
                    method: "GET",
                    headers: {
                        accept: "application/json",
                        "Content-Type": "application/json",
                        "auth": token
                    },
                }).then((conexionResponse) => {
                    conexionResponse.json().then((response) => {
                        resolve(response);
                    }).catch((error) => {
                        console.log(error);
                    });
                }).catch((error) => {
                    console.log(error);
                });
            })
                .catch((error) => {
                reject(error);
                console.log(error);
            });
        });
    }
    authenticate() {
        return new Promise((resolve, reject) => {
            fetch(this.hostApi + '/api/users/signin/fromApi', { method: 'POST', body: JSON.stringify({ "email": environment_1.environment.email, "password": environment_1.environment.password }), headers: {
                    accept: "application/json",
                    "Content-Type": "application/json",
                } }).then((res) => {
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
    Reconection() {
        manageConexionService.authenticate().then((token) => {
            fetch(`${this.hostApi}/api/conexions/getAll/Active`, {
                method: "GET",
                headers: {
                    accept: "application/json",
                    "Content-Type": "application/json",
                    "auth": token
                },
            }).then((getResponse) => {
                getResponse.json().then((response) => {
                    if (response.response.length > 0) {
                        const arrayPromise = [];
                        response.response.forEach((response) => {
                            const saveUrlAuth = utils.generateURL(dictionary_utils_1.default.session.getAuth, response.uuid);
                            arrayPromise.push(reconection_service_1.default.reconectToWhatsApp(saveUrlAuth, response.uuid, response.number_phone, response.id_status, response.id_service, response.created_by));
                        });
                        Promise.all(arrayPromise).then(() => {
                        }).catch((error) => {
                            console.log(error);
                        });
                    }
                });
            }).catch((error) => {
                console.log(error);
            });
        })
            .catch((error) => {
            console.log(error);
        });
    }
}
const manageConexionService = new ManageConexionService();
exports.default = manageConexionService;
