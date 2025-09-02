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
exports.deletePackage = exports.updatePackageHistory = exports.updatePackage = exports.unlinkPackageHistoryByVehicleId = exports.unlinkPackageHistoryByDeviceSerialId = exports.unlinkPackageHistory = exports.linkPackageHistory = exports.createPackageNew = exports.getPackageData = exports.getPackageTable = void 0;
const sql = require('mssql');
function getPackageTable(transaction, index, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .query(`
            DECLARE @packageTable IdType
            INSERT INTO @packageTable
            EXEC sp_filterPackage

            SELECT COUNT(*) AS count_data FROM @packageTable
            EXEC sp_formatPackage @packageTable = @packageTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getPackageTable = getPackageTable;
function getPackageData(transaction, package_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('package_id', sql.INT, package_id)
            .query(`
            SELECT 
                P.package_id, 
                P.package_name_code_id, COALESCE(M_name.value, '') AS package_name,
                P.package_type_code_id, COALESCE(M_type.value, '') AS package_type,
                COALESCE(P.package_price, '') AS package_price,
                COALESCE(P.package_start_date, '') AS package_start_date,
                COALESCE(P.package_end_date, '') AS package_end_date,
                COALESCE(P.package_cancel_date, '') AS package_cancel_date
            FROM Package P
            LEFT JOIN MasterCode M_name
            ON P.package_name_code_id = M_name.code_id
            LEFT JOIN MasterCode M_type
            ON P.package_type_code_id = M_type.code_id
            WHERE P.package_id = @package_id AND P.active = 1

            DECLARE @vehicleTable IdType
            INSERT INTO @vehicleTable 
            EXEC sp_filterVehicle @license_plate = '%', @customer_id = NULL, @fleet_id = NULL, @package_id = @package_id, @user_id = @user_id
            EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = 0, @lastIndex = 0, @user_id = NULL

            DECLARE @deviceTable IdType
            INSERT INTO @deviceTable
            EXEC sp_filterDevice @device_id = '%', @device_serial_id = NULL, @package_id = @package_id, @vehicle_id = NULL, @checkPackage = 0
            EXEC sp_formatDeviceTable @deviceTable = @deviceTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @packageHistoryTable IdType
            INSERT INTO @packageHistoryTable
            EXEC sp_filterInstallation @vehicle_id = null, @device_serial_id = null, @package_id = @package_id
            EXEC sp_formatInstallationTable @packageHistoryTable = @packageHistoryTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getPackageData = getPackageData;
function createPackageNew(transaction, packages, vehicle_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('package_name_code_id', sql.INT, packages.package_name_code_id)
            .input('package_type_code_id', sql.INT, packages.package_type_code_id)
            .input('package_price', sql.INT, packages.package_price)
            .input('package_start_date', sql.DATETIME, packages.package_start_date)
            .input('package_end_date', sql.DATETIME, packages.package_end_date)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_package @vehicle_id = @vehicle_id, @package_name_code_id = @package_name_code_id,
                @package_type_code_id = @package_type_code_id, @package_price = @package_price, @package_start_date = @package_start_date,
                @package_end_date = @package_end_date, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createPackageNew = createPackageNew;
function linkPackageHistory(transaction, vehicle_id, new_device_id, old_device_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('new_device_id', sql.INT, new_device_id)
            .input('old_device_id', sql.INT, old_device_id)
            .input('install_date', sql.DATETIME, datetime)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_packageHistory @vehicle_id = @vehicle_id, @new_device_id = @new_device_id, 
                @old_device_id = @old_device_id, @install_date = @install_date, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.linkPackageHistory = linkPackageHistory;
function unlinkPackageHistory(transaction, vehicle_id, device_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('device_id', sql.INT, device_id)
            .input('uninstall_date', sql.DATETIME, datetime)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_packageHistory @vehicle_id = @vehicle_id, @device_id = @device_id, 
                @uninstall_date = @uninstall_date, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.unlinkPackageHistory = unlinkPackageHistory;
// update uninstall column in tb_packageHistory by device_serial_id and clear box
function unlinkPackageHistoryByDeviceSerialId(transaction, device_serial_id, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_serial_id', sql.INT, device_serial_id)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_packageHistory_byDeviceSerialId @device_serial_id, @action_date
        `);
    });
}
exports.unlinkPackageHistoryByDeviceSerialId = unlinkPackageHistoryByDeviceSerialId;
function unlinkPackageHistoryByVehicleId(transaction, vehicle_id, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_packageHistory_byVehicleId @vehicle_id, @action_date
        `);
    });
}
exports.unlinkPackageHistoryByVehicleId = unlinkPackageHistoryByVehicleId;
function updatePackage(transaction, package_id, packages, vehicle_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('package_id', sql.INT, package_id)
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('package_name_code_id', sql.INT, packages.package_name_code_id)
            .input('package_type_code_id', sql.INT, packages.package_type_code_id)
            .input('package_price', sql.INT, packages.package_price)
            .input('package_start_date', sql.DATETIME, packages.package_start_date)
            .input('package_end_date', sql.DATETIME, packages.package_end_date)
            .input('package_cancel_date', sql.DATETIME, packages.package_cancel_date)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_package @package_id = @package_id, @vehicle_id = @vehicle_id, 
                @package_name_code_id = @package_name_code_id, @package_type_code_id = @package_type_code_id, 
                @package_price = @package_price, @package_start_date = @package_start_date, 
                @package_end_date = @package_end_date, @package_cancel_date = @package_cancel_date,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updatePackage = updatePackage;
function updatePackageHistory(transaction, package_id, package_history_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('package_id', sql.INT, package_id)
            .input('package_history_id', sql.INT, package_history_id)
            .query(`
            UPDATE PackageHistory
            SET package_id = @package_id
            WHERE package_history_id = @package_history_id
        `);
    });
}
exports.updatePackageHistory = updatePackageHistory;
function deletePackage(transaction, package_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('package_id', sql.INT, package_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_package @package_id = @package_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deletePackage = deletePackage;
