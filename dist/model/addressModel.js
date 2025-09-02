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
const devConfig = require('../config/dbconfig');
const sql = require('mssql');
const datetime_1 = require("../ultis/datetime");
const operation = __importStar(require("../operation/index"));
function getAddressTable(index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getAddressTable(pool, index, filter, user_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                address: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getAddressLocation(user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getAddressLocation(pool, user_id);
            return {
                addresses: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getAddressData(address_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getAddressData(pool, address_id, user_id);
            return {
                address: Object.assign(Object.assign({}, result.recordsets[0][0]), { address_type: result.recordsets[1] }),
                document: result.recordsets[2],
            };
        }
        catch (err) {
            throw err;
        }
    });
}
function createAddressData(body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            let addressResult = yield operation.createAddressNew(transaction, body.address, user_id, datetime);
            let address_id = addressResult.recordset[0].address_id;
            for (const addressMasterCode of body.address.address_type_code_id) {
                yield operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, null, null, address_id, null, user_id, datetime);
            }
            transaction.commit();
        }
        catch (err) {
            transaction.rollback();
            throw err;
        }
    });
}
function updateAddressData(address_id, body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateAddress(transaction, address_id, body.address, user_id, datetime);
            for (const addressMasterCode of body.address.address_type_code_idDelete) {
                yield operation.unlinkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
            }
            for (const addressMasterCode of body.address.address_type_code_id) {
                yield operation.linkAddressMasterCode(transaction, address_id, addressMasterCode, user_id, datetime);
            }
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, 'latin1').toString('utf8');
                yield operation.createDocumentNew(transaction, body.documentCodeNew[i], fileNameUTF8, files[i].buffer, null, null, address_id, null, user_id, datetime);
            }
            for (const document of body.documentDelete) {
                yield operation.deleteDocument(transaction, document, user_id, datetime);
            }
            transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function deleteAddress(address_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteAddressData(transaction, address_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function getAddressProvince() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getAddressProvince(pool);
            return {
                provinces: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getAddressDistrict(province) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getAddressDistrict(pool, province);
            return {
                districts: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getAddressSubDistrict(province, district) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getAddressSubDistrict(pool, province, district);
            return {
                sub_districts: result.recordsets[0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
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
