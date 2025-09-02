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
exports.checkDeviceConnected = exports.getZoneName = exports.getLineName = exports.getEventName = exports.deleteNotificationData = exports.updateNotification = exports.createNotificationNew = exports.getNotificationData = exports.getNotificationTable = void 0;
const sql = require('mssql');
function getNotificationTable(transaction, index, filter, fleet_id, evt_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('filter', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('fleet_id', sql.INT, fleet_id)
            .input('evt_id', sql.INT, evt_id)
            .query(`
            DECLARE @idTable IdType
            INSERT INTO @idTable
            EXEC sp_filterNotification @filter = @filter, @fleet_id = @fleet_id, @evt_id = @evt_id
            
            SELECT COUNT(*) AS count_data FROM @idTable
            EXEC sp_formatNotification @idTable = @idTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getNotificationTable = getNotificationTable;
function getNotificationData(transaction, id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('id', sql.INT, id)
            .query(`
            SELECT 
                FEPT.fleet_id,
                F.fleet_name,
                FEPT.evt_id,
                E.evt_name_th,
                FEPT.use_line,
                FEPT.use_email,
                FEPT.use_sms,
                FEPT.use_sms_broadcast,
                FEPT.bulk_sms_msg,
                FEPT.group_id,
                FEPT.no_day,
                FEPT.start_time,
                FEPT.stop_time,
                FEPT.delay_time,
                Z.zone_id, 
                COALESCE(Z.zone_desc, '-') AS zone_name, 
                FEPT.minimum_temp,
                FEPT.maximum_temp
            FROM Fleet_Evt_Params_Type FEPT
            LEFT JOIN Fleet F
            ON FEPT.fleet_id = F.fleet_id
            LEFT JOIN Event E
            ON FEPT.evt_id = E.evt_id
            LEFT JOIN ZebraDB..zone Z
            ON Z.zone_id = FEPT.zone_curfew_zone
            WHERE id = @id

            DECLARE @idTable IdType
            INSERT INTO @idTable 
            SELECT vehicle_id 
            FROM Fleet_Evt_Params_Type
            WHERE id = @id
            EXEC sp_formatVehicleTable @vehicleTable = @idTable, @firstIndex = 0, @lastIndex = 0, @user_id = NULL

        `);
    });
}
exports.getNotificationData = getNotificationData;
function createNotificationNew(transaction, body, group_id, no_day, vehicle_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('fleet_id', sql.INT, body.fleet_id)
            .input('evt_id', sql.INT, body.evt_id)
            .input('use_line', sql.BIT, body.use_line ? true : false)
            .input('use_email', sql.BIT, body.use_email ? true : false)
            .input('use_sms', sql.BIT, body.use_sms ? true : false)
            .input('use_sms_broadcast', sql.BIT, body.use_sms_broadcast ? true : false)
            .input('bulk_sms_msg', sql.NVARCHAR, body.bulk_sms_msg ? body.bulk_sms_msg.trim() : null)
            .input('group_id', sql.INT, group_id)
            .input('no_day', sql.INT, no_day)
            .input('start_time', sql.NVARCHAR, body.start_time)
            .input('stop_time', sql.NVARCHAR, body.stop_time)
            .input('delay_time', sql.INT, body.delay_time)
            .input('zone_id', sql.INT, body.zone_id)
            .input('minimum_temp', sql.INT, body.minimum_temp)
            .input('maximum_temp', sql.INT, body.maximum_temp)
            .input('vehicle_id', sql.INT, vehicle_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_notification @fleet_id, @evt_id, @use_line, @use_email, @use_sms,
                @use_sms_broadcast, @bulk_sms_msg, @group_id, @no_day, @start_time, @stop_time, @delay_time, @zone_id, 
                @minimum_temp, @maximum_temp, @vehicle_id, @action_by, @action_date
        `);
    });
}
exports.createNotificationNew = createNotificationNew;
function updateNotification(transaction, id, body, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('id', sql.INT, id)
            .input('use_line', sql.BIT, body.use_line ? true : false)
            .input('use_email', sql.BIT, body.use_email ? true : false)
            .input('use_sms', sql.BIT, body.use_sms ? true : false)
            .input('use_sms_broadcast', sql.BIT, body.use_sms_broadcast ? true : false)
            .input('bulk_sms_msg', sql.NVARCHAR, body.bulk_sms_msg ? body.bulk_sms_msg.trim() : null)
            .input('group_id', sql.INT, body.group_id[0])
            .input('start_time', sql.NVARCHAR, body.start_time)
            .input('stop_time', sql.NVARCHAR, body.stop_time)
            .input('delay_time', sql.INT, body.delay_time)
            .input('zone_id', sql.INT, body.zone_id)
            .input('minimum_temp', sql.INT, body.minimum_temp)
            .input('maximum_temp', sql.INT, body.maximum_temp)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_notification @id, @use_line, @use_email, @use_sms, @use_sms_broadcast, 
                @bulk_sms_msg, @group_id, @start_time, @stop_time, @delay_time, @zone_id, @minimum_temp, @maximum_temp,
                @action_by, @action_date
        `);
    });
}
exports.updateNotification = updateNotification;
function deleteNotificationData(transaction, id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('id', sql.INT, id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_notification @id, @action_by, @action_date
        `);
    });
}
exports.deleteNotificationData = deleteNotificationData;
function getEventName(transaction) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .query(`
            SELECT
                evt_id,
                evt_name_th,
                evt_name_en
            FROM Event
            WHERE evt_id IN (2,3,17,18,19,27,38,55,116,125,161,162)
        `);
    });
}
exports.getEventName = getEventName;
function getLineName(transaction, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .query(`
            SELECT
                MLA.group_id,
                MLA.group_name,
                MLA.message_contains AS abbrev
            FROM BC_ManageLineAlert MLA
            LEFT JOIN Profile_LineAlert PLA
            ON MLA.group_id = PLA.group_id
            WHERE PLA.profile_id = @profile_id
        `);
    });
}
exports.getLineName = getLineName;
function getZoneName(transaction, profile_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('profile_id', sql.INT, profile_id)
            .query(`
            SELECT Z.zone_id, Z.zone_desc AS zone_name
            FROM ZebraDB..fleet_zone_veh FZV
            LEFT JOIN ZebraDB..zone Z ON Z.zone_id = FZV.zone_id
            WHERE fleet_id IN (
                SELECT F.ref_fleet_id
                FROM Profile_Fleet PF
                LEFT JOIN Fleet F ON F.fleet_id = PF.fleet_id
                WHERE PF.profile_id = @profile_id AND F.active = 1 AND F.ref_fleet_id IS NOT NULL
            )
            GROUP BY Z.zone_id, Z.zone_desc
        `);
    });
}
exports.getZoneName = getZoneName;
function checkDeviceConnected(transaction, vehicleIdString) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicleIdString', sql.NVARCHAR, vehicleIdString)
            .query(`
            SELECT *
            FROM PackageHistory
            WHERE vehicle_id IN (${vehicleIdString}) AND uninstall_date IS NULL
        `);
    });
}
exports.checkDeviceConnected = checkDeviceConnected;
