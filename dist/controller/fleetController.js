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
const fleetModel_1 = __importDefault(require("../model/fleetModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
const restructFleet_1 = require("../ultis/restructFleet");
const filterFleet_1 = require("../ultis/filterFleet");
function getFleetTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            let filter = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            let result = yield fleetModel_1.default.getFleetTable('', user_id);
            let fleetTree = (0, restructFleet_1.restructFleet)(result[0], result[1]);
            fleetTree = (0, filterFleet_1.filterFleet)(fleetTree, filter);
            if (index >= 1) {
                fleetTree = fleetTree.slice(index - 1, index + 9);
            }
            let count_data = result[0].filter((e) => e.parent_fleet_id === null).length;
            result = { count_data: count_data, fleet: fleetTree };
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function getFleetTree(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            let result = yield fleetModel_1.default.getFleetTree(user_id);
            let fleetTree = (0, restructFleet_1.restructFleet)(result[0], result[1]);
            result = { fleets: fleetTree };
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function getFleetName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield fleetModel_1.default.getFleetName(user_id);
            (0, restructFleet_1.sumVehicleCount)(result.fleets);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function getFleetData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield fleetModel_1.default.getFleetData(req.params.id, user_id);
            if (result.fleet === undefined) {
                res.status(404).json({ status: 0, message: "Data not found in the Database" });
            }
            else {
                res.status(200).json({ status: 1, message: "ok", response: result });
            }
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function deleteFleet(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield fleetModel_1.default.deleteFleet(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, meesage: "failed from serverss", response: String(err) });
        }
    });
}
function createFleetData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.fleet.fleet_name) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield fleetModel_1.default.createFleetData(body, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateFleetData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            let { user_id, profile_id } = req.payload;
            if (!body.fleet.fleet_name) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield fleetModel_1.default.updateFleetData(req.params.id, body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function fleetManageSearch(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let search = req.query.search ? req.query.search : "";
            let { user_id, profile_id } = req.payload;
            let result = yield fleetModel_1.default.fleetManageSearch(search, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function fleetManageMove(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield fleetModel_1.default.fleetManageMove(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function fleetManageCopy(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield fleetModel_1.default.fleetManageCopy(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
function fleetManageRemove(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield fleetModel_1.default.fleetManageRemove(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) });
        }
    });
}
exports.default = { getFleetTable, getFleetTree, getFleetName, getFleetData, deleteFleet, createFleetData, updateFleetData, fleetManageSearch, fleetManageMove, fleetManageCopy, fleetManageRemove };
