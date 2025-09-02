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
const deviceModel_1 = __importDefault(require("../model/deviceModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getDeviceTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            const packageQuery = req.query.package !== undefined ? req.query.package : '0';
            const checkPackage = packageQuery.toLowerCase() === "true" ? true : !!parseInt(req.query.package);
            const result = yield deviceModel_1.default.getDeviceTable(index, filter, checkPackage);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getDeviceInVehicle(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield deviceModel_1.default.getDeviceInVehicle(req.params.id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getDeviceData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield deviceModel_1.default.getDeviceData(req.params.id);
            if (result.device === undefined) {
                res.status(404).json({ status: 0, message: "Data not found in the database" });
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
function deleteDevice(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield deviceModel_1.default.deleteDevice(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted succesfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createDeviceData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if ((body.migrate && !body.device.veh_id) || (!body.migrate && (!body.device.veh_id || !body.device.device_config_type_code_id))) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            // migrate device, vehicle by veh_id from ZebraDB database 
            if (body.migrate) {
                let result = yield deviceModel_1.default.checkMigrateDevcie(body.device.veh_id);
                if (result === undefined) {
                    res.status(401).json({ status: 0, message: { en: "veh_id is not found in the old database", th: "ไม่พบข้อมูล veh_id ในระบบเก่า", cn: "" } });
                    return;
                }
                else if (result.serial_no === null) {
                    res.status(401).json({ status: 0, message: { en: "box serial_id is not found in the old database", th: "ไม่พบรหัสซีเรียลของกล่องในระบบเก่า", cn: "" } });
                    return;
                }
                else if (!result.registration && !result.frame_no) {
                    res.status(401).json({ status: 0, message: { en: "license_plate and frame_no is not found in the old database", th: "ไม่พบป้ายทะเบียนและเลขตัวถังของยานพาหนะในระบบเก่า", cn: "" } });
                    return;
                }
            }
            yield deviceModel_1.default.createDeviceData(body, user_id);
            res.status(201).json({ status: 1, message: "created succesfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateDeviceData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.device.veh_id || !body.device.device_config_type_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield deviceModel_1.default.updateDeviceData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
exports.default = { getDeviceTable, getDeviceInVehicle, getDeviceData, deleteDevice, createDeviceData, updateDeviceData };
