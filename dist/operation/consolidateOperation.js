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
exports.updateVehIdVenderVehicles = exports.createMboxStatus = exports.checkExistVehicleDeviceSerialConnected = exports.getFleetVehicleConsolidateByDeviceSerialId = exports.getFleetVehicleConsolidateByVehicleId = exports.getFleetCustomerConsolidate = exports.getLatestVehIdConsolidate = void 0;
const sql = require('mssql');
function getLatestVehIdConsolidate(transaction) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            IF EXISTS (
                SELECT 1
                FROM Device
                WHERE veh_id LIKE '243490%'
            )
            BEGIN
                SELECT TOP (1) CAST(veh_id AS INT) AS veh_id
                FROM Device
                WHERE veh_id LIKE '243490%'
                ORDER BY veh_id DESC
            END
            ELSE BEGIN
                SELECT CAST(243490000 AS INT) AS veh_id
            END
        `);
    });
}
exports.getLatestVehIdConsolidate = getLatestVehIdConsolidate;
function getFleetCustomerConsolidate(transaction, customerCode, boxId) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('customerCode', sql.NVARCHAR, customerCode)
            .input('boxId', sql.NVARCHAR, boxId)
            .query(`
            SELECT customer_id, fleet_id
            FROM [ConsolidateDB]..venders
            WHERE vender_code = @customerCode

            SELECT device_serial_id
            FROM DeviceSerial
            WHERE serial_id = @boxId
        `);
    });
}
exports.getFleetCustomerConsolidate = getFleetCustomerConsolidate;
function getFleetVehicleConsolidateByVehicleId(transaction, vehicle_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .query(`
            SELECT fleet_id
            FROM Fleet_Vehicle
            WHERE vehicle_id = @vehicle_id
        `);
    });
}
exports.getFleetVehicleConsolidateByVehicleId = getFleetVehicleConsolidateByVehicleId;
function getFleetVehicleConsolidateByDeviceSerialId(transaction, device_serial_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_serial_id', sql.INT, device_serial_id)
            .query(`
            SELECT vehicle_id
            FROM PackageHistory
            WHERE uninstall_date IS NULL AND device_id IN (
                SELECT device_id
                FROM Device
                WHERE device_serial_id = @device_serial_id
            )
        `);
    });
}
exports.getFleetVehicleConsolidateByDeviceSerialId = getFleetVehicleConsolidateByDeviceSerialId;
function checkExistVehicleDeviceSerialConnected(transaction, vehicle_id, device_serial_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('device_serial_id', sql.INT, device_serial_id)
            .query(`
            SELECT 1 AS result
            FROM PackageHistory PH
            LEFT JOIN Device D ON D.device_id = PH.device_id
            WHERE PH.vehicle_id = @vehicle_id AND D.device_serial_id = @device_serial_id AND PH.uninstall_date IS NULL
        `);
    });
}
exports.checkExistVehicleDeviceSerialConnected = checkExistVehicleDeviceSerialConnected;
function createMboxStatus(transaction, veh_id, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('veh_id', sql.INT, veh_id)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            IF NOT EXISTS (
                SELECT 1
                FROM ZebraDB_Log..mbox_status
                WHERE veh_id = @veh_id
            )
            BEGIN
                INSERT INTO ZebraDB_Log..mbox_status (veh_id, rec_timestamp, source_ip, source_port, local_ip, local_port, isConnected, type_of_box)
                VALUES (@veh_id, @action_date, '0.0.0.0', 0, '0.0.0.0', 0, 1, 'V')
            END
            ELSE BEGIN
                UPDATE ZebraDB_Log..mbox_status
                SET rec_timestamp = @action_date
                WHERE veh_id = @veh_id
            END
        `);
    });
}
exports.createMboxStatus = createMboxStatus;
function updateVehIdVenderVehicles(transaction, veh_id, boxId, chassisNo) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('veh_id', sql.INT, veh_id)
            .input('boxId', sql.NVARCHAR, boxId)
            .input('chassisNo', sql.NVARCHAR, chassisNo)
            .query(`
            UPDATE [ConsolidateDB]..vender_vehicles
            SET veh_id = @veh_id
            WHERE box_id = @boxId AND chassis_no = @chassisNo
        `);
    });
}
exports.updateVehIdVenderVehicles = updateVehIdVenderVehicles;
