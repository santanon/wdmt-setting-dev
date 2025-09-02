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
const addressModel_1 = __importDefault(require("../model/addressModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getAddressTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = (10 * (parseInt(page) - 1)) + 1;
            const filterLocation = req.query.filter !== undefined ? req.query.filter : "";
            let { user_id, profile_id } = req.payload;
            const result = yield addressModel_1.default.getAddressTable(index, filterLocation, user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getAddressLocation(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield addressModel_1.default.getAddressLocation(user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getAddressData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield addressModel_1.default.getAddressData(req.params.id, user_id);
            if (result.address.address_id === undefined) {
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
function createAddressData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.address.sub_district || !body.address.district || !body.address.province || !body.address.postal_code) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield addressModel_1.default.createAddressData(body, files, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateAddressData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.address.sub_district || !body.address.district || !body.address.province || !body.address.postal_code) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield addressModel_1.default.updateAddressData(req.params.id, body, files, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function deleteAddress(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield addressModel_1.default.deleteAddress(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getAddressProvince(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const result = yield addressModel_1.default.getAddressProvince();
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getAddressDistrict(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const province = req.query.province !== undefined ? req.query.province : "%";
            const result = yield addressModel_1.default.getAddressDistrict(province);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getAddressSubDistrict(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const province = req.query.province !== undefined ? req.query.province : "%";
            const district = req.query.district !== undefined ? req.query.district : "%";
            const result = yield addressModel_1.default.getAddressSubDistrict(province, district);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
exports.default = {
    getAddressTable,
    getAddressLocation,
    getAddressData,
    createAddressData,
    updateAddressData,
    deleteAddress,
    getAddressProvince,
    getAddressDistrict,
    getAddressSubDistrict,
};
