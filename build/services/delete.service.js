"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dictionary_utils_1 = __importDefault(require("../dictionary.utils"));
const fs = require("fs");
const path = require("path");
class deleteFolderService {
    deleteFile(folderPath) {
        console.log(`${dictionary_utils_1.default.messages.deleteStarted} ${folderPath}`);
        if (!fs.existsSync(folderPath)) {
            console.log(`${dictionary_utils_1.default.messages.carpet} ${folderPath} ${dictionary_utils_1.default.messages.carpetNotExist}`);
            return;
        }
        try {
            const items = fs.readdirSync(folderPath);
            items.forEach((item) => {
                const itemPath = path.join(folderPath, item);
                if (fs.lstatSync(itemPath).isFile()) {
                    fs.unlinkSync(itemPath);
                    console.log(`${dictionary_utils_1.default.messages.fileDelete} ${itemPath}`);
                }
                else if (fs.lstatSync(itemPath).isDirectory()) {
                    console.log(`${dictionary_utils_1.default.messages.carpetConserve} ${itemPath}`);
                }
            });
        }
        catch (error) {
            console.error(`${dictionary_utils_1.default.messages.errorToDeleteFile} ${error}`);
        }
    }
}
const deletefolderService = new deleteFolderService();
exports.default = deletefolderService;
