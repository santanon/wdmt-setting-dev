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
const userAccountModel_1 = __importDefault(require("../model/userAccountModel"));
const TokenManager = require("../ultis/tokenManager");
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
const errorMsg_1 = require("../ultis/errorMsg");
const { sendMailCreateUser } = require('../ultis/sendMail');
function getUserAccountTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield userAccountModel_1.default.getUserAccountTable(index, filter, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getUserAccountData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield userAccountModel_1.default.getUserAccountData(req.params.id);
            if (result.userAccount === undefined) {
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
function deleteUserAccountData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield userAccountModel_1.default.deleteUserAccountData(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createUserAccountData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.userAccount.username || !body.userAccount.password || !body.userAccount.name || !body.userAccount.profile_id || !body.userAccount.user_type_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            let hashedPassword = yield TokenManager.getHashedPassword(body.userAccount.password);
            body.userAccount.password = hashedPassword;
            yield userAccountModel_1.default.createUserAccountData(body, user_id);
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailRegex.test(body.userAccount.email)) {
                const emailSent = yield sendMailCreateUser(body.userAccount.email, body.userAccount.username, body.userAccount.password, body.userAccount.profile_name);
                if (emailSent.status) {
                    res.status(201).json({ status: 1, message: "created and email was sent successfully" });
                }
                else {
                    res.status(201).json({ status: 1, message: `created successfully but email sent failed because ${emailSent.error}` });
                }
            }
            else {
                res.status(201).json({ status: 1, message: "created successfully but email was not sent" });
            }
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateUserAccountData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.userAccount.username || !body.userAccount.name || !body.userAccount.profile_id || !body.userAccount.user_type_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield userAccountModel_1.default.updateUserAccount(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateUserAccountPassword(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            if (user_id !== 1) {
                let error = (0, errorMsg_1.errorMsg)(403, "Forbidden", "ผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึงทรัพยากรที่ร้องขอ", "");
                throw error;
            }
            else if (!body.old_password || !body.new_password) {
                let error = (0, errorMsg_1.errorMsg)(400, "Bad Request", "พารามิเตอร์ที่ส่งมาไม่ครบหรือไม่ถูกต้อง", "");
                throw error;
            }
            let foundUser = yield userAccountModel_1.default.getAccountPassword(req.params.id);
            if (!foundUser) {
                let error = (0, errorMsg_1.errorMsg)(404, "Not Found", "ระบบไม่พบข้อมูลที่ถูกร้องขอ", "");
                throw error;
            }
            let match = yield TokenManager.comparePassword(body.old_password, foundUser.password);
            if (!match) {
                let error = (0, errorMsg_1.errorMsg)(400, "Incorrect Old Password", "รหัสผ่านเดิมไม่ถูกต้อง", "");
                throw error;
            }
            let hashedPassword = yield TokenManager.getHashedPassword(body.new_password);
            body.hashed_password = hashedPassword;
            yield userAccountModel_1.default.updateUserAccountPassword(req.params.id, body.hashed_password, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            next(err);
        }
    });
}
exports.default = { getUserAccountTable, getUserAccountData, deleteUserAccountData, createUserAccountData, updateUserAccountData, updateUserAccountPassword };
