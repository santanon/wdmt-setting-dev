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
const customerModel_1 = __importDefault(require("../model/customerModel"));
const handleError_1 = require("../middleware/handleError");
const validationText_1 = require("../ultis/validationText");
function getCustomerTable(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const page = req.query.page === undefined ? "0" : req.query.page;
            const index = 10 * (parseInt(page) - 1) + 1;
            const filter = req.query.filter !== undefined ? req.query.filter : "";
            const rentalQuery = req.query.rental !== undefined ? req.query.rental : '0';
            const rental = rentalQuery.toLowerCase() === "true" ? true : !!parseInt(req.query.rental);
            let { user_id, profile_id } = req.payload;
            const result = yield customerModel_1.default.getCustomerTable(index, filter, user_id, rental);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getCustomerName(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield customerModel_1.default.getCustomerName(user_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getCustomerCheck(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let customer_name = req.query.customer_name || "";
            yield customerModel_1.default.getCustomerCheck(customer_name);
            res.status(200).json({ status: 1, message: "ok" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function getCustomerOwnerFleet(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let result = yield customerModel_1.default.getCustomerOwnerFleet(req.params.fleet_id);
            res.status(200).json({ status: 1, message: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getCustomerOwnerUser(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let result = yield customerModel_1.default.getCustomerOwnerUser(req.params.user_id);
            res.status(200).json({ status: 1, memssage: "ok", response: result });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function getCustomerData(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            const result = yield customerModel_1.default.getCustomerData(req.params.id, user_id);
            if (result.customer === undefined) {
                res.status(404).json({ status: 0, message: "Data not found in the database" });
            }
            else {
                res.status(200).json({ status: 1, message: "ok", response: result });
            }
        }
        catch (err) {
            console.log(err);
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function deleteCustomer(req, res) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let { user_id, profile_id } = req.payload;
            yield customerModel_1.default.deleteCustomer(req.params.id, user_id);
            res.status(200).json({ status: 1, message: "deleted successfully" });
        }
        catch (err) {
            res.status(500).json({ status: 0, message: "failed from server", response: err });
        }
    });
}
function createCustomerData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.customer.customer_name || !body.customer.sales_type_code_id || !body.customer.customer_type_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield customerModel_1.default.createCustomerData(body, files, user_id);
            res.status(201).json({ status: 1, message: "created successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
function updateCustomerData(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const id = req.params.id;
            const body = JSON.parse(req.body.jsonData);
            const files = req.files || [];
            let { user_id, profile_id } = req.payload;
            if (!body.customer.customer_name || !body.customer.sales_type_code_id || !body.customer.customer_type_code_id) {
                res.status(500).json(validationText_1.fillMessage);
                return 0;
            }
            yield customerModel_1.default.updateCustomerData(id, body, files, user_id);
            res.status(200).json({ status: 1, message: "updated successfully" });
        }
        catch (err) {
            (0, handleError_1.duplicateError)(err, next);
        }
    });
}
exports.default = {
    getCustomerTable,
    getCustomerName,
    getCustomerCheck,
    getCustomerOwnerFleet,
    getCustomerOwnerUser,
    getCustomerData,
    deleteCustomer,
    createCustomerData,
    updateCustomerData,
};
