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
exports.getAddressSubDistrict = exports.getAddressDistrict = exports.getAddressProvince = exports.deleteAddressData = exports.updateAddress = exports.createAddressNew = exports.getAddressData = exports.getAddressLocation = exports.getAddressTable = void 0;
const sql = require('mssql');
function getAddressTable(transaction, index, filter, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('location', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @addressTable IdType
            INSERT INTO @addressTable
            EXEC sp_filterAddress @location = @location, @customer_id = NULL, @person_id = NULL, @user_id = @user_id
            
            SELECT COUNT(*) AS count_data FROM @addressTable
            EXEC sp_formatAddressTable @addressTable = @addressTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getAddressTable = getAddressTable;
function getAddressLocation(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id);
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id

            SELECT
                address_id,
                COALESCE(name + ', ', '') +
                COALESCE(house_no + ', ', '') +
                COALESCE('หมู่ที่ ' + village_no + ', ', '') + 
                COALESCE('ซอย' + alley + ', ', '') +
                COALESCE('ถนน' + road + ', ', '') + 
                COALESCE(sub_district + ', ', '') +
                COALESCE(district + ', ', '') +
                COALESCE(province + ', ', '') +
                COALESCE(postal_code , '') as location
            FROM Address
            WHERE active = 1 AND (@create_by IS NULL OR create_by IN (SELECT user_id FROM @userIdTable))
        `);
    });
}
exports.getAddressLocation = getAddressLocation;
function getAddressData(transaction, address_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('address_id', sql.INT, address_id)
            .input('user_id', sql.INT, user_id)
            .query(`
            SELECT
                address_id,
                COALESCE(A.name, '') AS name,
                COALESCE(A.house_no, '') AS house_no,
                COALESCE(A.village_no, '') AS village_no,
                COALESCE(A.alley, '') AS alley,
                COALESCE(A.road, '') AS road,
                COALESCE(A.sub_district, '') AS sub_district,
                COALESCE(A.district, '') AS district,
                COALESCE(A.province, '') AS province,
                COALESCE(A.postal_code, '') AS postal_code
            FROM Address A
            WHERE A.address_id = @address_id AND A.active = 1

            SELECT
                am.address_type_code_id,
                m.value as address_type
            FROM Address_MasterCode am
            LEFT JOIN MasterCode m
            ON am.address_type_code_id = m.code_id
            WHERE am.address_id = @address_id

            DECLARE @documentTable IdType
            INSERT INTO @documentTable
            EXEC sp_filterDocument @document_name = '%', @customer_id = NULL, @person_id = NULL, 
                @address_id = @address_id, @vehicle_id = NULL, @user_id = @user_id
            EXEC sp_formatDocument @documentTable = @documentTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getAddressData = getAddressData;
function createAddressNew(transaction, address, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('name', sql.NVARCHAR, address.name ? address.name.trim() : null)
            .input('house_no', sql.NVARCHAR, address.house_no ? address.house_no.trim() : null)
            .input('village_no', sql.NVARCHAR, address.village_no ? address.village_no.trim() : null)
            .input('alley', sql.NVARCHAR, address.alley ? address.alley.trim() : null)
            .input('road', sql.NVARCHAR, address.road ? address.road.trim() : null)
            .input('sub_district', sql.NVARCHAR, address.sub_district ? address.sub_district.trim() : null)
            .input('district', sql.NVARCHAR, address.district ? address.district.trim() : null)
            .input('province', sql.NVARCHAR, address.province ? address.province.trim() : null)
            .input('postal_code', sql.NVARCHAR, address.postal_code ? address.postal_code.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_address @name = @name, @house_no = @house_no, @village_no = @village_no,
                @alley = @alley, @road = @road, @sub_district = @sub_district, @district = @district,
                @province = @province, @postal_code = @postal_code, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createAddressNew = createAddressNew;
function updateAddress(transaction, address_id, address, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('address_id', sql.INT, address_id)
            .input('name', sql.NVARCHAR, address.name ? address.name.trim() : null)
            .input('house_no', sql.NVARCHAR, address.house_no ? address.house_no.trim() : null)
            .input('village_no', sql.NVARCHAR, address.village_no ? address.village_no.trim() : null)
            .input('alley', sql.NVARCHAR, address.alley ? address.alley.trim() : null)
            .input('road', sql.NVARCHAR, address.road ? address.road.trim() : null)
            .input('sub_district', sql.NVARCHAR, address.sub_district ? address.sub_district.trim() : null)
            .input('district', sql.NVARCHAR, address.district ? address.district.trim() : null)
            .input('province', sql.NVARCHAR, address.province ? address.province.trim() : null)
            .input('postal_code', sql.NVARCHAR, address.postal_code ? address.postal_code.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_address @address_id = @address_id, @name = @name, @house_no = @house_no,
                @village_no = @village_no, @alley = @alley, @road = @road, @sub_district = @sub_district, @district = @district,
                @province = @province, @postal_code = @postal_code, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateAddress = updateAddress;
function deleteAddressData(transaction, address_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('address_id', sql.INT, address_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_address @address_id = @address_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteAddressData = deleteAddressData;
function getAddressProvince(transaction) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            SELECT DISTINCT province_th
            FROM AddressModel
            ORDER BY province_th
        `);
    });
}
exports.getAddressProvince = getAddressProvince;
function getAddressDistrict(transaction, province) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('province_th', sql.NVARCHAR, province.trim())
            .query(`
            SELECT DISTINCT district_th
            FROM AddressModel
            WHERE province_th LIKE @province_th
            ORDER BY district_th
        `);
    });
}
exports.getAddressDistrict = getAddressDistrict;
function getAddressSubDistrict(transaction, province, district) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('province_th', sql.NVARCHAR, province.trim())
            .input('district_th', sql.NVARCHAR, district.trim())
            .query(`
            SELECT DISTINCT address_model_id, sub_district_th, postal_code
            FROM AddressModel
            WHERE province_th LIKE @province_th AND district_th LIKE @district_th
            ORDER BY sub_district_th
        `);
    });
}
exports.getAddressSubDistrict = getAddressSubDistrict;
