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
const vehicleModelModel_1 = __importDefault(require("../model/vehicleModelModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getVehicleModelTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            const result = yield vehicleModelModel_1.default.getVehicleModelTable(index, filter);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getVehicleModelData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield vehicleModelModel_1.default.getVehicleModelData(req.params.id);
            if (result.vehicleModel === undefined) {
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
function createVehicleModelData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.vehicleModel.brand || !body.vehicleModel.model) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield vehicleModelModel_1.default.createVehicleModelData(body, user_id);
            res.status(201).json({ status: 1, message: "created seccessfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateVehicleModelData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.vehicleModel.brand || !body.vehicleModel.model) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield vehicleModelModel_1.default.updateVehicleModelData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated seccessfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deleteVehicleModelData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const id = req.params.id;
            let { user_id, profile_id } = req.payload;
            yield vehicleModelModel_1.default.deleteVehicleModelData(id, user_id);
            res.status(200).json({ status: 1, message: "deleted seccessfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getVehicleModelBrand(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield vehicleModelModel_1.default.getVehicleModelBrand();
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getVehicleModelModel(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const brand = req.query.brand !== undefined ? req.query.brand : "%";
            const result = yield vehicleModelModel_1.default.getVehicleModelModel(brand);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
exports.default = { getVehicleModelTable, getVehicleModelData, createVehicleModelData, updateVehicleModelData, deleteVehicleModelData, getVehicleModelBrand, getVehicleModelModel };
