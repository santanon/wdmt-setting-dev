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
const migrationModel_1 = __importDefault(require("../model/migrationModel"));
const errorMsg_1 = require("../ultis/errorMsg");
function migrationFleet(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            let { customer_id } = req.query;
            let fleet_id = req.params.fleet_id;
            if (user_id !== 1) {
                let error = (0, errorMsg_1.errorMsg)(403, "Forbidden", "ผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึงทรัพยากรที่ร้องขอ", "");
                throw error;
            }
            yield migrationModel_1.default.migrationFleet(fleet_id, customer_id, user_id);
            res.status(200).json({ status: 1, message: `migrate fleet successfully` });
        }
        catch (err) {
            if (err.statusCode) {
                res.status(err.statusCode).json(err.error);
            }
            else {
                res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
            }
        }
    });
}
exports.default = { migrationFleet };
