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
const profileModel_1 = __importDefault(require("../model/profileModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getProfileTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield profileModel_1.default.getProfileTable(index, filter, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getProfileName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield profileModel_1.default.getProfileName(user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getProfileData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield profileModel_1.default.getProfileData(req.params.id);
            if (result.profile === undefined) {
                res.status(404).json({ status: 0, message: "Data not found in the Database" });
            }
            else {
                let featureObject = JSON.parse(result.profile.featureJson);
                result.profile.featureJson = featureObject;
                res.status(200).json({ status: 1, message: "ok", response: result });
            }
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createProfileData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.profile.profile_name || !body.profile.featureJson) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield profileModel_1.default.createProfileData(body, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateProfileData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.profile.profile_name || !body.profile.featureJson) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield profileModel_1.default.updateProfileData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deleteProfileData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield profileModel_1.default.deleteProfileData(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
exports.default = { getProfileTable, getProfileName, getProfileData, createProfileData, updateProfileData, deleteProfileData };
