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
const documentModel_1 = __importDefault(require("../model/documentModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
const readXLSX_1 = require("../ultis/readXLSX");
const returnResponse_1 = require("../ultis/returnResponse");
const XLSX = require("xlsx");
function getDocumentTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = 10 * (parseInt(page) - 1) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield documentModel_1.default.getDocumentTable(index, filter, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res
                .status(500)
                .json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getDocumentData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield documentModel_1.default.getDocumentData(req.params.id);
            if (result.document === undefined) {
                res
                    .status(404)
                    .json({ status: 0, message: "Data not found in the Database" });
            }
            else {
                res.status(200).json({ status: 1, message: "ok", response: result });
            }
        }
        catch (err) {
            res
                .status(500)
                .json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createDocumentData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.document.document_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield documentModel_1.default.createDocumentData(body, files, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateDocumentData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.document.document_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield documentModel_1.default.updateDocumentData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deleteDocumentData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield documentModel_1.default.deleteDocumentData(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            res
                .status(500)
                .json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function downloadDocument(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield documentModel_1.default.downloadDocument(req.params.id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res
                .status(500)
                .json({ status: 0, message: "failed from server", response: err });
        }
    });
}
// เส้น import โครงสร้างใหม่
function importFleetCreate(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const files = req.files[0] || [];
            const data = (0, readXLSX_1.readXLSX)(files);
            yield documentModel_1.default.importFleetCreate(data, user_id);
            res.status(200).json({ message: "good boii." });
        }
        catch (err) {
            console.log(err);
            res
                .status(500)
                .json({ status: 0, message: "failed from server", response: err });
        }
    });
}
// เส้น import ปรับเปลี่ยนโครงสร้าง
function importFleetUpdate(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const files = req.files[0] || [];
            const data = (0, readXLSX_1.readXLSX)(files);
            yield documentModel_1.default.importFleetUpdate(data, user_id);
            res.status(200).json({ message: "good boii." });
        }
        catch (err) {
            console.log(err);
            res
                .status(500)
                .json({ status: 0, message: "failed from server", response: err });
        }
    });
}
// เส้น upload เอกสารเป็น code
function uploadDocumentTemplate(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const files = req.files || [];
            const body = req.body;
            const result = yield documentModel_1.default.insertDocumentTemplate(body.document_code, body.document_name, files);
            if (!result.status)
                return res.status(500).json(result);
            return res.status(201).json(result);
        }
        catch (err) {
            return res.status(500).json((0, returnResponse_1.clientResponse)(500, "Failed From Server", err));
        }
    });
}
// เส้น download เอกสารเป็น id ของ fleet ที่ profile นั้น ๆ เห็น
function getFleetFromProfileFleet(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const { profile_id } = req.payload;
            const result = yield documentModel_1.default.selectFleetFromProfileFleet(profile_id);
            if (!result.status)
                return res.status(500).json(result);
            return res.status(200).json(result);
        }
        catch (err) {
            return res.status(500).json((0, returnResponse_1.clientResponse)(500, "Failed From Server", err));
        }
    });
}
// เส้น download เอกสารตาม code
function getDocumentTemplate(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const id = req.params.id;
            const result = yield documentModel_1.default.selectDocumentTemplate(Number(id));
            if (!result.status)
                return res.status(500).json(result);
            return res.status(200).json(result);
        }
        catch (err) {
            return res.status(500).json((0, returnResponse_1.clientResponse)(500, "Failed From Server", err));
        }
    });
}
exports.default = {
    getDocumentTable,
    getDocumentData,
    createDocumentData,
    updateDocumentData,
    deleteDocumentData,
    downloadDocument,
    importFleetCreate,
    importFleetUpdate,
    uploadDocumentTemplate,
    getFleetFromProfileFleet,
    getDocumentTemplate,
};
