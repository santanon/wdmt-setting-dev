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
exports.verifyPermission = void 0;
const errorMsg_1 = require("../ultis/errorMsg");
const userAccountModel_1 = __importDefault(require("../model/userAccountModel"));
function verifyPermission(permission_id) {
    return function (req, res, next) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let { user_id, profile_id } = req.payload;
                let verify = yield userAccountModel_1.default.verifyPermission(permission_id, profile_id);
                if (!verify) {
                    let error = (0, errorMsg_1.errorMsg)(403, "Forbidden", "ผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึงทรัพยากรที่ร้องขอ", "");
                    throw error;
                }
                next();
            }
            catch (error) {
                next(error);
            }
        });
    };
}
exports.verifyPermission = verifyPermission;
