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
const packageModel_1 = __importDefault(require("../model/packageModel"));
const handleError_1 = require("../middleware/handleError");
function getPackageTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            const result = yield packageModel_1.default.getPackageTable(index, filter);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getPackageData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield packageModel_1.default.getPackageData(req.params.id);
            if (result.package === undefined) {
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
function createPackageData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            yield packageModel_1.default.createPackageData(body, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updatePackageData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            yield packageModel_1.default.updatePackageData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deletePackageData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield packageModel_1.default.deletePackageData(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
exports.default = { getPackageTable, getPackageData, createPackageData, updatePackageData, deletePackageData };
