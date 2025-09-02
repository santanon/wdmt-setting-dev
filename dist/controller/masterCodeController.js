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
const masterCodeModel_1 = __importDefault(require("../model/masterCodeModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getMasterCode(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.query;
            let result = yield masterCodeModel_1.default.getMasterCode(body);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getMasterCodeTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            const result = yield masterCodeModel_1.default.getMasterCodeTable(index, filter);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getMasterCodeData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let result = yield masterCodeModel_1.default.getMasterCodeData(req.params.id);
            if (result.masterCode === undefined) {
                res.status(404).json({ status: 0, message: "Data not found in the Database" });
            }
            else {
                res.status(200).json({ status: 1, message: "ok", response: result });
            }
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createMasterCodeData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.masterCode.category || !body.masterCode.value) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield masterCodeModel_1.default.createMasterCodeData(body, user_id);
            res.status(201).json({ status: 1, message: "created seccessfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateMasterCodeData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.masterCode.category || !body.masterCode.value) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield masterCodeModel_1.default.updateMasterCodeData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated seccessfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deleteMasterCode(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield masterCodeModel_1.default.deleteMasterCode(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted seccessfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getMasterCodeCategory(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let result = yield masterCodeModel_1.default.getMasterCodeCategory();
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getMasterCodeClass(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const category = req.query.category !== undefined ? req.query.category : "%";
            let result = yield masterCodeModel_1.default.getMasterCodeClass(category);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
exports.default = {
    getMasterCode,
    getMasterCodeTable,
    getMasterCodeData,
    createMasterCodeData,
    updateMasterCodeData,
    deleteMasterCode,
    getMasterCodeCategory,
    getMasterCodeClass
};
