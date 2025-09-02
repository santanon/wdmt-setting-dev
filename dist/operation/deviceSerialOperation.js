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
exports.findDeviceSerialBySerialId = exports.updateDeviceSerial = exports.createDeviceSerialNew = exports.deleteDeviceSerial = exports.getDeviceSerialData = exports.getDeviceSerialId = exports.getDeviceSerialTable = void 0;
const sql = require('mssql');
function getDeviceSerialTable(transaction, index, filter) {
    return __awaiter(this, void 0, void 0, function* () {
        return transaction.request()
            .input('serial_id', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .query(`
            DECLARE @deviceSerialTable IdType
            INSERT INTO @deviceSerialTable 
            EXEC sp_filterDeviceSerial @serial_id = @serial_id, @device_id = NULL
            
            SELECT COUNT(*) AS count_data FROM @deviceSerialTable
            EXEC sp_formatDeviceSerialTable @deviceSerialTable = @deviceSerialTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getDeviceSerialTable = getDeviceSerialTable;
function getDeviceSerialId(transaction, type, user_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('type', sql.NVARCHAR, type.trim())
            .input('user_id', sql.INT, user_id)
            .query(`
            DECLARE @create_by INT = (SELECT create_by FROM UserAccount WHERE user_id = @user_id);
            DECLARE @userIdTable TABLE (user_id INT)
            INSERT INTO @userIdTable
            EXEC sp_desc_userAccount @user_id

            SELECT 
                device_serial_id, serial_id
            FROM DeviceSerial
            WHERE active = 1 AND (@create_by IS NULL OR create_by IN (SELECT user_id FROM @userIdTable)) AND
                (
                    (@type = 'gps' AND device_type_code_id IN (311, 313, 314)) OR
                    (@type = 'dvr' AND device_type_code_id IN (312)) OR
                    (@type <> 'gps' AND @type <> 'dvr')
                )
            ORDER BY device_serial_id
        `);
    });
}
exports.getDeviceSerialId = getDeviceSerialId;
function getDeviceSerialData(transaction, device_serial_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_serial_id', sql.INT, device_serial_id)
            .query(`
            SELECT 
                DS.device_serial_id, 
                COALESCE(DS.serial_id, '') AS serial_id, 
                COALESCE(DS.imei_serial, '') AS imei_serial,
                DS.device_type_code_id,
                COALESCE(M.value, '') AS device_type, 
                DS.create_date
            FROM DeviceSerial DS
            LEFT JOIN MasterCode M
            ON DS.device_type_code_id = M.code_id
            WHERE DS.device_serial_id = @device_serial_id AND DS.active = 1

            DECLARE @deviceTable IdType
            INSERT INTO @deviceTable
            EXEC sp_filterDevice @device_id = '%', @device_serial_id = @device_serial_id, @package_id = NULL, @vehicle_id = NULL, @checkPackage = 0
            EXEC sp_formatDeviceTable @deviceTable = @deviceTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @packageHistoryTable IdType
            INSERT INTO @packageHistoryTable
            EXEC sp_filterInstallation @vehicle_id = null, @device_serial_id = @device_serial_id, @package_id = NULL
            EXEC sp_formatInstallationTable @packageHistoryTable = @packageHistoryTable, @firstIndex = 0, @lastIndex = 0
        `);
    });
}
exports.getDeviceSerialData = getDeviceSerialData;
function deleteDeviceSerial(transaction, device_serial_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_serial_id', sql.INT, device_serial_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_deviceSerial @device_serial_id = @device_serial_id,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteDeviceSerial = deleteDeviceSerial;
function createDeviceSerialNew(transaction, deviceSerial, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('serial_id', sql.NVARCHAR, deviceSerial.serial_id ? deviceSerial.serial_id.trim() : null)
            .input('imei_serial', sql.NVARCHAR, deviceSerial.imei_serial ? deviceSerial.imei_serial.trim() : null)
            .input('device_type_code_id', sql.INT, deviceSerial.device_type_code_id)
            .input('create_date', sql.DATETIME, datetime)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_deviceSerial @serial_id = @serial_id, @imei_serial = @imei_serial,  
                @device_type_code_id = @device_type_code_id, @create_date = @create_date, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createDeviceSerialNew = createDeviceSerialNew;
function updateDeviceSerial(transaction, device_serial_id, deviceSerial, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_serial_id', sql.INT, device_serial_id)
            .input('serial_id', sql.NVARCHAR, deviceSerial.serial_id ? deviceSerial.serial_id.trim() : null)
            .input('imei_serial', sql.NVARCHAR, deviceSerial.imei_serial ? deviceSerial.imei_serial.trim() : null)
            .input('device_type_code_id', sql.INT, deviceSerial.device_type_code_id)
            .input('create_date', sql.DATETIME, deviceSerial.create_date)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_deviceSerial @device_serial_id = @device_serial_id, 
                @serial_id = @serial_id, @imei_serial = @imei_serial,  
                @device_type_code_id = @device_type_code_id, @create_date = @create_date, 
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateDeviceSerial = updateDeviceSerial;
function findDeviceSerialBySerialId(transaction, serial_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('serial_id', sql.NVARCHAR, serial_id.trim())
            .query(`
            SELECT *
            FROM DeviceSerial
            WHERE serial_id = @serial_id AND active = 1
        `);
    });
}
exports.findDeviceSerialBySerialId = findDeviceSerialBySerialId;
