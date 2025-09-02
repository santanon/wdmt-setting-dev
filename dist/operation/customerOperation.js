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
exports.updateCustomer = exports.createCustomerNew = exports.deleteCustomer = exports.getCustomerData = exports.getCustomerOwnerUser = exports.getCustomerOwnerFleet = exports.getCustomerCheck = exports.getCustomerName = exports.getCustomerTable = void 0;
const sql = require('mssql');
function getCustomerTable(transaction, index, filter, user_id, rental) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_name', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('user_id', sql.INT, user_id)
            .input('rental', sql.BIT, rental)
            .query(`
            DECLARE @customerTable IdType
            INSERT INTO @customerTable
            EXEC sp_filterCustomer @customer_name = @customer_name, @fleet_id = NULL, @person_id = NULL, @vehicle_id = NULL, @user_id = @user_id, @rental = @rental

            SELECT COUNT(*) AS count_data FROM @customerTable
            EXEC sp_formatCustomerTable @customerTable = @customerTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getCustomerTable = getCustomerTable;
function getCustomerName(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id);
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id

            SELECT customer_id, customer_name
            FROM Customer
            WHERE active = 1 AND (@create_by IS NULL OR create_by IN (SELECT user_id FROM @userIdTable))
            ORDER BY customer_name
        `);
    });
}
exports.getCustomerName = getCustomerName;
function getCustomerCheck(transaction, customer_name) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_name', sql.NVARCHAR, customer_name.trim())
            .query(`
            IF EXISTS (
                SELECT 1
                FROM Customer
                WHERE customer_name = @customer_name
            )
            BEGIN
                RAISERROR('Cannot insert duplicate customer name.', 16, 1);
            END
        `);
    });
}
exports.getCustomerCheck = getCustomerCheck;
function getCustomerOwnerFleet(transaction, fleet_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, fleet_id)
            .query(`
            DECLARE @customerTable IdType

            INSERT INTO @customerTable
            SELECT customer_id
            FROM Fleet_Customer
            WHERE fleet_id = @fleet_id
            
            SELECT COUNT(*) AS count_data FROM @customerTable
            EXEC sp_formatCustomerTable @customerTable, 0, 0 
        `);
    });
}
exports.getCustomerOwnerFleet = getCustomerOwnerFleet;
function getCustomerOwnerUser(transaction, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @customerTable IdType

            INSERT INTO @customerTable
            SELECT customer_id
            FROM UserAccount
            WHERE user_id = @user_id

            SELECT COUNT(*) AS count_data FROM @customerTable
            EXEC sp_formatCustomerTable @customerTable, 0, 0 
        `);
    });
}
exports.getCustomerOwnerUser = getCustomerOwnerUser;
function getCustomerData(transaction, customer_id, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('user_id', sql.INT, user_id)
            .query(`
            SELECT 
                C.customer_id, C.customer_name, 
                C.sales_type_code_id, COALESCE(M_salestype.value, '') AS sales_type, 
                C.customer_type_code_id, COALESCE(M_customertype.value, '') as customer_type
            FROM Customer C
            LEFT JOIN MasterCode M_salestype
            ON C.sales_type_code_id = M_salestype.code_id
            LEFT JOIN MasterCode M_customertype
            ON C.customer_type_code_id = M_customertype.code_id
            WHERE customer_id = @customer_id AND C.active = 1

            DECLARE @customerRentTable IdType
            INSERT INTO @customerRentTable
            EXEC sp_filterCustomerRent @customer_id = @customer_id
            EXEC sp_formatCustomerTable @customerTable = @customerRentTable, @firstIndex = 0, @lastIndex = 0
            
            DECLARE @fleetTable IdType
            INSERT INTO @fleetTable
            EXEC sp_filterFleet @fleet_name = '%', @customer_id = @customer_id, @vehicle_id = NULL, @profile_id = NULL
            EXEC sp_formatFleetTable @fleetTable = @fleetTable, @firstIndex = 0, @lastIndex = 0
            
            DECLARE @contactTable IdType
            INSERT INTO @contactTable
            EXEC sp_filterContact @value = '%', @customer_id = @customer_id, @person_id = NULL, @user_id = @user_id
            EXEC sp_formatContactTable @contactTable = @contactTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @addressTable IdType
            INSERT INTO @addressTable
            EXEC sp_filterAddress @location = '%', @customer_id = @customer_id, @person_id = NULL, @user_id = @user_id
            EXEC sp_formatAddressTable @addressTable = @addressTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @personTable IdType
            INSERT INTO @personTable
            EXEC sp_filterPerson @fullname = '%', @customer_id = @customer_id, @fleet_id = NULL, @vehicle_id = NULL, @user_id = @user_id, @checkRole = ''
            EXEC sp_formatPersonTable @personTable = @personTable, @firstIndex = 0, @lastIndex = 0
            
            DECLARE @vehicleTable IdType
            INSERT INTO @vehicleTable 
            EXEC sp_filterVehicle @license_plate = '%', @customer_id = @customer_id, @fleet_id = NULL, @package_id = NULL, @user_id = @user_id
            EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = 0, @lastIndex = 0, @user_id = @user_id

            DECLARE @documentTable IdType
            INSERT INTO @documentTable
            EXEC sp_filterDocument @document_name = '%', @customer_id = @customer_id, @person_id = NULL, 
                @address_id = NULL, @vehicle_id = NULL, @user_id = @user_id
            EXEC sp_formatDocument @documentTable = @documentTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getCustomerData = getCustomerData;
function deleteCustomer(transaction, customer_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_customer @customer_id = @customer_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteCustomer = deleteCustomer;
function createCustomerNew(transaction, customer, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_name', sql.NVARCHAR, customer.customer_name ? customer.customer_name.trim() : null)
            .input('sales_type_code_id', sql.INT, customer.sales_type_code_id)
            .input('customer_type_code_id', sql.INT, customer.customer_type_code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_customer @customer_name = @customer_name, @sales_type_code_id = @sales_type_code_id, 
                @customer_type_code_id = @customer_type_code_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createCustomerNew = createCustomerNew;
function updateCustomer(transaction, customer_id, customer, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customer_id', sql.INT, customer_id)
            .input('customer_name', sql.NVARCHAR, customer.customer_name ? customer.customer_name.trim() : null)
            .input('sales_type_code_id', sql.INT, customer.sales_type_code_id)
            .input('customer_type_code_id', sql.INT, customer.customer_type_code_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_customer @customer_id = @customer_id, @customer_name = @customer_name,
                @sales_type_code_id = @sales_type_code_id, @customer_type_code_id = @customer_type_code_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateCustomer = updateCustomer;
