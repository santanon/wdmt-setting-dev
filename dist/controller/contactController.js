"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const contactModel_1 = __importDefault(require("../model/contactModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getContactTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filterValue = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield contactModel_1.default.getContactTable(index, filterValue, user_id);
            res.status(200).json({ status: 1, message: 'ok', response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: 'failed from server', response: err });
        }
    });
}
function getContactData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield contactModel_1.default.getContactData(req.params.id);
            if (result.contact === undefined) {
                res.status(404).json({ status: 0, message: "Data not found in the database" });
            }
            else {
                res.status(200).json({ status: 1, message: 'ok', response: result });
            }
        }
        catch (err) {
            res.status(500).json({ status: 0, message: 'failed from server', response: err });
        }
    });
}
function deleteContact(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield contactModel_1.default.deleteContact(req.params.id, user_id);
            res.status(200).json({ status: 1, message: 'deleted successfully' });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: 'failed from server', response: err });
        }
    });
}
function createContactData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.contact.contact_code_id || !body.contact.value) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield contactModel_1.default.createContactData(body, user_id);
            res.status(201).json({ status: 1, message: 'created succesfully' });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateContactData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.contact.contact_code_id || !body.contact.value) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield contactModel_1.default.updateContactData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: 'updated succesfully' });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
exports.default = { getContactTable, getContactData, deleteContact, createContactData, updateContactData };
