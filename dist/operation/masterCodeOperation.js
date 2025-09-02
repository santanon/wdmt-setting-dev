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
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMasterCodeClass = exports.getMasterCodeCategory = exports.deleteMasterCode = exports.updateMasterCodeData = exports.createMasterCodeData = exports.getMasterCodeData = exports.getMasterCodeTable = exports.getMasterCode = void 0;
const sql = require('mssql');
function getMasterCode(transaction, category, classes) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('category', sql.NVARCHAR, category ? category.trim() : "%")
            .input('class', sql.NVARCHAR, classes ? classes.trim() : "%")
            .query(`
            SELECT 
                code_id,
                COALESCE(category, 'null') AS category,
                COALESCE(class, 'null') AS class,
                COALESCE(value, 'null') AS value,
                active
            FROM MasterCode
            WHERE category LIKE @category ${classes === undefined ? "" : `AND class ${classes === "null" ? "IS NULL" : "LIKE @class"}`} AND active = 1
        `);
    });
}
exports.getMasterCode = getMasterCode;
function getMasterCodeTable(transaction, index, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('value', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .query(`
            DECLARE @masterCodeTable IdType
            INSERT INTO @masterCodeTable
            EXEC sp_filterMasterCode @value = @value

            SELECT COUNT(*) AS count_data FROM @masterCodeTable
            EXEC sp_formatMasterCode @masterCodeTable = @masterCodeTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getMasterCodeTable = getMasterCodeTable;
function getMasterCodeData(transaction, code_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('code_id', sql.INT, code_id)
            .query(`
            SELECT
                code_id, category, 
                COALESCE(class, 'null') AS class, 
                COALESCE(value, 'null') AS value
            FROM MasterCode
            WHERE code_id = @code_id AND active  = 1
        `);
    });
}
exports.getMasterCodeData = getMasterCodeData;
function createMasterCodeData(transaction, masterCode, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return transaction.request()
            .input('category', sql.NVARCHAR, masterCode.category !== "" ? masterCode.category : null)
            .input('class', sql.NVARCHAR, masterCode.class !== "null" ? masterCode.class : null)
            .input('value', sql.NVARCHAR, masterCode.value ? masterCode.value.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_masterCode @category = @category, @class = @class, @value = @value,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createMasterCodeData = createMasterCodeData;
function updateMasterCodeData(transaction, code_id, masterCode, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return transaction.request()
            .input('code_id', sql.INT, code_id)
            .input('category', sql.NVARCHAR, masterCode.category !== "" ? masterCode.category : null)
            .input('class', sql.NVARCHAR, masterCode.class !== "null" ? masterCode.class : null)
            .input('value', sql.NVARCHAR, masterCode.value ? masterCode.value.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_masterCode @code_id = @code_id, @category = @category, 
                @class = @class, @value = @value, @action_by = @action_by, 
                @action_date = @action_date
        `);
    });
}
exports.updateMasterCodeData = updateMasterCodeData;
function deleteMasterCode(transaction, code_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return transaction.request()
            .input('code_id', sql.INT, code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_masterCode @code_id = @code_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteMasterCode = deleteMasterCode;
function getMasterCodeCategory(transaction) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            SELECT category
            FROM MasterCode
            WHERE active = 1
            GROUP BY category
        `);
    });
}
exports.getMasterCodeCategory = getMasterCodeCategory;
function getMasterCodeClass(transaction, category) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('category', sql.NVARCHAR, category)
            .query(`
            SELECT COALESCE(class, 'null') AS class
            FROM MasterCode
            WHERE category LIKE @category AND active = 1
            GROUP BY class
        `);
    });
}
exports.getMasterCodeClass = getMasterCodeClass;
