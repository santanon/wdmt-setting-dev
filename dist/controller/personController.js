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
const personModel_1 = __importDefault(require("../model/personModel"));
const handleError_1 = require("../middleware/handleError");
const errorMsg_1 = require("../ultis/errorMsg");
const validationText_1 = require("../ultis/validationText");
function getPersonTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            const role = req.query.role !== undefined ? req.query.role : "";
            let { user_id, profile_id } = req.payload;
            const result = yield personModel_1.default.getPersonTable(index, filter, role, user_id, profile_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getDriverFleet(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const vehicle_id = req.params.vehicle_id;
            const filter = req.query.filter || "";
            if (!parseInt(vehicle_id)) {
                let error = (0, errorMsg_1.errorMsg)(401, "Incorrect vehicle_id", "รหัสยานยนต์ไม่ถูกต้อง", "");
                throw error;
            }
            const result = yield personModel_1.default.getDriverFleet(vehicle_id, filter);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            next(err);
        }
    });
}
function getDriverByFleetId(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let result = yield personModel_1.default.getDriverByFleetId(req.params.fleet_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getPersonName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            let fleet_id = req.query.fleet_id || null;
            const role = req.query.role !== undefined ? req.query.role : "";
            const result = yield personModel_1.default.getPersonName(role, fleet_id, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getPersonCheck(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let firstname = req.query.firstname || "";
            let lastname = req.query.lastname || "";
            yield personModel_1.default.getPersonCheck(firstname, lastname);
            res.status(200).json({ status: 1, message: "ok" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function getPersonData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield personModel_1.default.getPersonData(req.params.id, user_id);
            if (result.person.person_id === undefined) {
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
function daletePerson(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield personModel_1.default.deletePerson(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function createPersonData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.person.title_code_id || !body.person.firstname || !body.person.lastname) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield personModel_1.default.createPersonData(body, files, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updatePersonDate(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.person.title_code_id || !body.person.firstname || !body.person.lastname) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield personModel_1.default.updatePersonDate(req.params.id, body, files, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function personManageSearch(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let search = req.query.search ? req.query.search : "";
            let { user_id, profile_id } = req.payload;
            let result = yield personModel_1.default.personManageSearch(search, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function personManageMove(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield personModel_1.default.personManageMove(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function personManageCopy(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield personModel_1.default.personManageCopy(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function personManageRemove(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let body = req.body;
            let { user_id, profile_id } = req.payload;
            yield personModel_1.default.personManageRemove(body, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
exports.default = {
    getPersonTable,
    getDriverFleet,
    getDriverByFleetId,
    getPersonName,
    getPersonCheck,
    getPersonData,
    daletePerson,
    createPersonData,
    updatePersonDate,
    personManageSearch,
    personManageMove,
    personManageCopy,
    personManageRemove,
};
