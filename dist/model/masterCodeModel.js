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
const devConfig = require('../config/dbconfig');
const sql = require('mssql');
const operation = __importStar(require("../operation/index"));
function getMasterCode(body) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = [];
            if (typeof (body.category) !== typeof ([])) {
                let temp = yield operation.getMasterCode(pool, body.category, body.class);
                result.push(temp.recordsets[0]);
            }
            else if (typeof (body.category) === typeof ([])) {
                for (let i = 0; i < body.category.length; i++) {
                    let temp = yield operation.getMasterCode(pool, body.category[i], body.class[i]);
                    result.push(temp.recordsets[0]);
                }
            }
            return result;
        }
        catch (err) {
            throw err;
        }
    });
}
function getMasterCodeTable(index, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getMasterCodeTable(pool, index, filter);
            return {
                count_data: result.recordsets[0][0].count_data,
                masterCode: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getMasterCodeData(code_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getMasterCodeData(pool, code_id);
            return {
                masterCode: result.recordsets[0][0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function createMasterCodeData(body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.createMasterCodeData(transaction, body.masterCode, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function updateMasterCodeData(code_id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateMasterCodeData(transaction, code_id, body.masterCode, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function deleteMasterCode(code_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteMasterCode(transaction, code_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function getMasterCodeCategory() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getMasterCodeCategory(pool);
            return {
                categories: result.recordsets[0]
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getMasterCodeClass(category) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getMasterCodeClass(pool, category);
            return {
                classes: result.recordsets[0]
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
exports.default = {
    getMasterCode,
    getMasterCodeTable,
    getMasterCodeData,
    createMasterCodeData,
    updateMasterCodeData,
    deleteMasterCode,
    getMasterCodeCategory,
    getMasterCodeClass
};
