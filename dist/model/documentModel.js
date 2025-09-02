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
const xlsx_1 = require("../ultis/xlsx");
const returnResponse_1 = require("../ultis/returnResponse");
function getDocumentTable(index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDocumentTable(pool, index, filter, user_id);
            return {
                count_data: result.recordsets[0][0].count_data,
                document: result.recordsets[1],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function getDocumentData(document_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.getDocumentData(pool, document_id);
            return {
                document: result.recordsets[0][0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function createDocumentData(body, files, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            for (let i = 0; i < files.length; i++) {
                let fileNameUTF8 = Buffer.from(files[i].originalname, "latin1").toString("utf8");
                yield operation.createDocumentNew(transaction, body.document.document_code_id, fileNameUTF8, files[i].buffer, body.document.customer_id, body.document.person_id, body.document.address_id, body.document.vehicle_id, user_id, datetime);
            }
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function updateDocumentData(document_id, body, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.updateDocument(transaction, document_id, body.document, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            yield transaction.rollback();
            throw err;
        }
    });
}
function deleteDocumentData(document_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            yield operation.deleteDocument(transaction, document_id, user_id, datetime);
            yield transaction.commit();
        }
        catch (err) {
            console.log(err);
            transaction.rollback();
            throw err;
        }
    });
}
function downloadDocument(document_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            let result = yield operation.downloadDocument(pool, document_id);
            return {
                document: result.recordsets[0][0],
            };
        }
        catch (err) {
            console.log(err);
            throw err;
        }
    });
}
function importFleetCreate(data, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            let mem_fleet_id = {};
            let mem_key = [];
            transaction = pool.transaction();
            yield transaction.begin();
            for (let i = 0; i < data.length; i++) {
                let old_header = Object.keys(data[i]);
                for (let j = 0; j < old_header.length; j++) {
                    if (!mem_key.includes(old_header[j])) {
                        mem_key.push(old_header[j]);
                    }
                    let index_key = mem_key.indexOf(old_header[j]);
                    let temp_parent_fleet_id = null;
                    if (mem_key[index_key - 1]) {
                        temp_parent_fleet_id = mem_fleet_id[mem_key[index_key - 1]];
                    }
                    let fleetResult = yield operation.createFleetNew(transaction, {
                        fleet_name: data[i][old_header[j]].toString(),
                        parent_fleet_id: temp_parent_fleet_id,
                    }, user_id, datetime);
                    let fleet_id = fleetResult.recordset[0].fleet_id;
                    mem_fleet_id[old_header[j]] = fleet_id;
                }
            }
            yield transaction.commit();
        }
        catch (err) {
            yield transaction.rollback();
            throw err;
        }
    });
}
function importFleetUpdate(data, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        let transaction;
        try {
            let datetime = (0, datetime_1.getDateTime)();
            let pool = yield sql.connect(devConfig);
            transaction = pool.transaction();
            yield transaction.begin();
            for (const obj of data) {
                console.log(obj);
                if (obj.change_to !== "")
                    yield operation.updateFleetName(transaction, obj.fleet_id, obj.change_to, user_id, datetime);
            }
            yield transaction.commit();
        }
        catch (err) {
            yield transaction.rollback();
            throw err;
        }
    });
}
function insertDocumentTemplate(document_code, document_name, file) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            const result = yield pool
                .request()
                .input("document_code", sql.INT, document_code)
                .input("document_name", sql.NVARCHAR, document_name)
                .input("file", sql.VARBINARY, file[0].buffer).query(`
          EXEC sp_insert_document_template @document_code, @document_name, @file
      `);
            return (0, returnResponse_1.clientResponse)(200, "insert success", {});
        }
        catch (err) {
            return (0, returnResponse_1.clientResponse)(500, "Fail From Mssql", err);
        }
    });
}
function selectDocumentTemplate(document_code) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            const result = yield pool
                .request()
                .input("document_code", sql.INT, document_code).query(`
          EXEC sp_select_document_template @document_code
      `);
            return (0, returnResponse_1.clientResponse)(200, "select success", {
                documentTemplate: result.recordset[0],
            });
        }
        catch (err) {
            return (0, returnResponse_1.clientResponse)(500, "Fail From Mssql", err);
        }
    });
}
function selectFleetFromProfileFleet(profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            let pool = yield sql.connect(devConfig);
            const result = yield pool.request().input("profile_id", sql.INT, profile_id)
                .query(`
          EXEC sp_select_fleet_from_profile_fleet @profile_id
      `);
            const buffer = (0, xlsx_1.objectsOfArrayToBuffer)(result);
            return (0, returnResponse_1.clientResponse)(200, "select success", {
                name: "ChangeStructureTemplate.xlsx",
                buffer,
            });
        }
        catch (err) {
            return (0, returnResponse_1.clientResponse)(500, "Fail From Mssql", err);
        }
    });
}
exports.default = {
    getDocumentTable,
    getDocumentData,
    createDocumentData,
    updateDocumentData,
    deleteDocumentData,
    downloadDocument,
    importFleetCreate,
    importFleetUpdate,
    insertDocumentTemplate,
    selectDocumentTemplate,
    selectFleetFromProfileFleet,
};
