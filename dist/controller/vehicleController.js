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
const vehicleModel_1 = __importDefault(require("../model/vehicleModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getVehicleTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = 10 * (parseInt(page) - 1) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield vehicleModel_1.default.getVehicleTable(index, filter, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getVehicleLicensePlate(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let fleet_id = req.query.fleet_id || null;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield vehicleModel_1.default.getVehicleLicensePlate(fleet_id, filter, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getVehicleData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield vehicleModel_1.default.getVehicleData(req.params.id, profile_id, user_id);
            if (result.vehicle === undefined) {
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
function deleteVehicle(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield vehicleModel_1.default.deleteVehicle(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createVehicleData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.vehicle.license_plate || !body.vehicle.frame_no) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield vehicleModel_1.default.createVehicleData(body, files, user_id);
            res.status(201).json({ status: 1, message: "created seccessfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateVehicleData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.vehicle.license_plate || !body.vehicle.frame_no) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield vehicleModel_1.default.updateVehicleData(req.params.id, body, files, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateVehicleDriver(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield vehicleModel_1.default.updateVehicleDriver(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
exports.default = {
    getVehicleTable,
    getVehicleLicensePlate,
    getVehicleData,
    deleteVehicle,
    createVehicleData,
    updateVehicleData,
    updateVehicleDriver,
};
