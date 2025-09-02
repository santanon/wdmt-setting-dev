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
const consolidateModel_1 = __importDefault(require("../model/consolidateModel"));
const errorMsg_1 = require("../ultis/errorMsg");
function createVehicleConsolidate(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const customerCode = req.params.customerCode;
            const body = req.body;
            let { user_id, profile_id } = req.payload;
            let result = yield consolidateModel_1.default.getFleetCustomerBoxIdConsolidate(customerCode, body.boxId);
            let { fleet_id, customer_id, device_serial_id } = result;
            if (!fleet_id || !customer_id) {
                let error = (0, errorMsg_1.errorMsg)(417, "Customer code not register or activate.", "โค้ดลูกค้ายังไม่ได้รับการลงทะเบียนหรือเปิดใช้งาน", "");
                throw error;
            }
            if (body.vehiclePlate === undefined || body.chassisNo === undefined || body.boxId === undefined ||
                body.imei === undefined || body.telNo === undefined || body.speedLimit === undefined ||
                body.fuelTankSize === undefined || body.mic === undefined || body.noTemp === undefined ||
                body.minTemp === undefined || body.maxTemp === undefined ||
                body.driverId === undefined || body.driverName === undefined) {
                let error = (0, errorMsg_1.errorMsg)(400, "Missing Parameter.", "ได้รับพารามิเตอร์ไม่ครบตามที่กำหนด", "");
                throw error;
            }
            if (!body.vehiclePlate || !body.chassisNo || !body.boxId || typeof (body.speedLimit) !== "number" ||
                typeof (body.fuelTankSize) !== "number" || !body.mic || typeof (body.noTemp) !== "number" ||
                !body.driverId || !body.driverName) {
                let error = (0, errorMsg_1.errorMsg)(400, "Missing required parameter.", "ได้รับพารามิเตอร์ที่จำเป็นไม่ครบตามที่กำหนด", "");
                throw error;
            }
            yield consolidateModel_1.default.createVehicleConsolidate(fleet_id, customer_id, body, user_id);
            res.status(200).json({ status: 1, message: "create vehicle consolidate succes" });
        }
        catch (err) {
            if (err.statusCode) {
                res.status(err.statusCode).json(err.error);
            }
            else {
                res.status(500).json({ status: 0, message: "Internal Server Error", response: String(err) });
            }
        }
    });
}
exports.default = { createVehicleConsolidate };
