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
exports.downloadDocument = exports.deleteDocument = exports.updateDocument = exports.createDocumentNew = exports.getDocumentData = exports.getDocumentTable = void 0;
const sql = require("mssql");
function getDocumentTable(transaction, index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("document_name", sql.NVARCHAR, "%" + filter + "%")
            .input("firstIndex", sql.INT, index)
            .input("lastIndex", sql.INT, index + 9)
            .input("user_id", sql.INT, user_id)
            .query(`
      DECLARE @documentTable IdType
      INSERT INTO @documentTable
      EXEC sp_filterDocument @document_name = @document_name, @customer_id = NULL, @person_id = NULL,
      @address_id = NULL, @vehicle_id = NULL, @user_id = @user_id

      SELECT COUNT(*) AS count_data FROM @documentTable
      EXEC sp_formatDocument @documentTable = @documentTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
    `);
    });
}
exports.getDocumentTable = getDocumentTable;
function getDocumentData(transaction, document_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request().input("document_id", sql.INT, document_id)
            .query(`
            SELECT 
                D.document_id,
      D.document_code_id,
      COALESCE(M_type.value, '') AS document_type,
      COALESCE(D.document_name, '') AS document_name,
      D.create_date,
      RTRIM(
        CASE
                        WHEN D.customer_id IS NOT NULL
                        THEN COALESCE(C.customer_name, '')
                        WHEN D.person_id IS NOT NULL
                        THEN COALESCE(P.firstname + ' ', '') + COALESCE(P.lastname + ' ', '') + COALESCE('(' + P.nickname + ')', '')
                        WHEN D.address_id IS NOT NULL
                        THEN 
                            COALESCE(A.name + ', ', '') +
        COALESCE(A.house_no + ', ', '') +
        COALESCE('หมู่ที่ ' + A.village_no + ', ', '') +
        COALESCE('ซอย' + A.alley + ', ', '') +
        COALESCE('ถนน' + A.road + ', ', '') +
        COALESCE(A.sub_district + ', ', '') +
        COALESCE(A.district + ', ', '') +
        COALESCE(A.province + ', ', '') +
        COALESCE(A.postal_code, '')
                        WHEN D.vehicle_id IS NOT NULL
                        THEN COALESCE(V.license_plate, '-') + COALESCE(' (' + M_province.value + ')', '')
                    END
      ) AS owner_name,
      CASE
                    WHEN D.customer_id IS NOT NULL
                    THEN 'ลูกค้า'
                    WHEN D.person_id IS NOT NULL
                    THEN 'บุคคล'
                    WHEN D.address_id IS NOT NULL
                    THEN 'ที่อยู่'
                    WHEN D.vehicle_id IS NOT NULL
                    THEN 'ยานพาหนะ'
                END AS owner_type,
      D.customer_id,
      D.person_id,
      D.address_id,
      D.vehicle_id
            FROM Document D
            LEFT JOIN Customer C
            ON D.customer_id = C.customer_id
            LEFT JOIN Person P
            ON D.person_id = P.person_id
            LEFT JOIN Address A
            ON D.address_id = A.address_id
            LEFT JOIN Vehicle V
            ON D.vehicle_id = V.vehicle_id
            LEFT JOIN MasterCode M_type
            ON D.document_code_id = M_type.code_id
            LEFT JOIN MasterCode M_province
            ON V.registration_province_code_id = M_province.code_id
            WHERE D.document_id = @document_id AND D.active = 1
      `);
    });
}
exports.getDocumentData = getDocumentData;
function createDocumentNew(transaction, document_code_id, document_name, value, customer_id, person_id, address_id, vehicle_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("document_code_id", sql.INT, document_code_id)
            .input("customer_id", sql.INT, customer_id)
            .input("person_id", sql.INT, person_id)
            .input("address_id", sql.INT, address_id)
            .input("vehicle_id", sql.INT, vehicle_id)
            .input("document_name", sql.NVARCHAR, document_name !== "" ? document_name : null)
            .input("value", sql.VARBINARY, value !== "" ? value : null)
            .input("create_date", sql.DATETIME, datetime)
            .input("action_by", sql.INT, action_by)
            .input("action_date", sql.DATETIME, datetime)
            .query(`
        EXEC sp_insert_document @document_code_id = @document_code_id, @customer_id = @customer_id,
        @person_id = @person_id, @address_id = @address_id, @vehicle_id = @vehicle_id,
        @document_name = @document_name, @value = @value, @create_date = @create_date,
        @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.createDocumentNew = createDocumentNew;
function updateDocument(transaction, document_id, document, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input("document_id", sql.INT, document_id)
            .input("document_code_id", sql.INT, document.document_code_id)
            .input("document_name", sql.NVARCHAR, document.document_name !== "" ? document.document_name : null)
            .input("action_by", sql.INT, action_by)
            .input("action_date", sql.DATETIME, datetime)
            .query(`
      EXEC sp_update_document @document_id = @document_id, @document_code_id = @document_code_id,
      @document_name = @document_name, @action_by = @action_by, @action_date = @action_date
    `);
    });
}
exports.updateDocument = updateDocument;
function deleteDocument(transaction, document_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction
            .request()
            .input("document_id", sql.INT, document_id)
            .input("action_by", sql.INT, action_by)
            .input("action_date", sql.DATETIME, datetime).query(`
            EXEC sp_delete_document @document_id = @document_id, @action_by = @action_by, @action_date = @action_date
      `);
    });
}
exports.deleteDocument = deleteDocument;
function downloadDocument(transaction, document_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request().input("document_id", sql.INT, document_id)
            .query(`
            SELECT 
                document_name, value
            FROM Document
            WHERE document_id = @document_id
      `);
    });
}
exports.downloadDocument = downloadDocument;
