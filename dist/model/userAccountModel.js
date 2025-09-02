"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const datetime_1 = require("../ultis/datetime");
const devConfig = require("../config/dbconfig");
const sql = require("mssql");
const operation = __importStar(require("../operation/index"));
function getUserAccountTable(index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getUserAccountTable(pool, index, filter, user_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                userAccount: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getUserAccountData(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getUserAccountData(pool, user_id);
            return {
                userAccount: result.recordsets[0][0],
                person: result.recordsets[1],
                customer: result.recordsets[2],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function deleteUserAccountData(user_id, action_by) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteUserAccount(transaction, user_id, action_by, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function createUserAccountData(body, action_by) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let person_id = null;
            let customer_id = null;
            if (body.personNew[0]) {
                let person = body.personNew[0];
                let personResult = yield operation.createPersonNew(transaction, person.person, action_by, datetime);
                person_id = personResult.recordset[0].person_id;
                yield operation.linkPersonRole(transaction, person_id, 20, action_by, datetime);
                for (const contact of person.contactNew) {
                    yield operation.createContactNew(transaction, contact, person_id, null, action_by, datetime);
                }
            }
            else {
                person_id = body.personExist[0];
            }
            if (body.customerNew[0]) {
                let customer = body.customerNew[0];
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, action_by, datetime);
                customer_id = customerResult.recordset[0].customer_id;
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, action_by, datetime);
                }
            }
            else {
                customer_id = body.customerExist[0];
            }
            yield operation.createUserAccountNew(transaction, body.userAccount, person_id, customer_id, action_by, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function updateUserAccount(user_id, body, action_by) {
    var _a, _b;
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let person_id = (_a = body.personDelete[0]) !== null && _a !== void 0 ? _a : null;
            let customer_id = (_b = body.customerDelete[0]) !== null && _b !== void 0 ? _b : null;
            if (body.personNew[0]) {
                let person = body.personNew[0];
                let personResult = yield operation.createPersonNew(transaction, person.person, action_by, datetime);
                person_id = personResult.recordset[0].person_id;
                yield operation.linkPersonRole(transaction, person_id, 20, action_by, datetime);
            }
            else {
                person_id = body.personExist[0];
            }
            if (body.customerNew[0]) {
                let customer = body.customerNew[0];
                let customerResult = yield operation.createCustomerNew(transaction, customer.customer, action_by, datetime);
                customer_id = customerResult.recordset[0].customer_id;
                for (const contact of customer.contactNew) {
                    yield operation.createContactNew(transaction, contact, null, customer_id, action_by, datetime);
                }
            }
            else {
                customer_id = body.customerExist[0];
            }
            yield operation.updateUserAccount(transaction, user_id, body.userAccount, person_id, customer_id, action_by, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function getAccountPassword(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getUserAccountPassword(pool, user_id);
            return result.recordsets[0][0];
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function updateUserAccountPassword(user_id, new_password, action_by) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateUserAccountPassword(transaction, user_id, new_password, action_by, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function verifyPermission(permission_id, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.verifyPermission(pool, permission_id, profile_id);
            return result.recordset[0].verify;
        }
        catch (err) {
            throw String(err);
        }
    });
}
exports.default = {
    getUserAccountTable,
    getUserAccountData,
    deleteUserAccountData,
    createUserAccountData,
    updateUserAccount,
    getAccountPassword,
    updateUserAccountPassword,
    verifyPermission,
};
