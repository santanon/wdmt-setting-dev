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
exports.updateDeviceOption = exports.updateDeviceConfig = exports.updateDevice = exports.createDeviceOptionNew = exports.createDeviceConfigNew = exports.createDeviceNew = exports.deleteDevice = exports.getDeviceData = exports.getDeviceInVehicle = exports.getDeviceTable = void 0;
const sql = require('mssql');
function getDeviceTable(transaction, index, filter, checkPackage) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.NVARCHAR, "%" + filter.trim() + "%")
            .input('firstIndex', sql.INT, index)
            .input('lastIndex', sql.INT, index + 9)
            .input('checkPackage', sql.BIT, checkPackage)
            .query(`
            DECLARE @deviceTable IdType
            INSERT INTO @deviceTable
            EXEC sp_filterDevice @device_id = @device_id, @device_serial_id = NULL, @package_id = NULL, @vehicle_id = NULL, @checkPackage = @checkPackage
            
            SELECT COUNT(*) AS count_data FROM @deviceTable
            EXEC sp_formatDeviceTable @deviceTable = @deviceTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `);
    });
}
exports.getDeviceTable = getDeviceTable;
function getDeviceInVehicle(transaction, vehicle_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('vehicle_id', sql.INT, vehicle_id)
            .query(`
            DECLARE @deviceTable IdType
            INSERT INTO @deviceTable
            EXEC sp_filterDevice @device_id = '%', @device_serial_id = NULL, @package_id = NULL, @vehicle_id = @vehicle_id, @checkPackage = 1
            EXEC sp_formatDeviceTable @deviceTable = @deviceTable, @firstIndex = 0, @lastIndex = 0

            SELECT package_history_id, device_id
            FROM PackageHistory
    		WHERE vehicle_id = @vehicle_id AND uninstall_date IS NULL AND package_id IS NULL
        `);
    });
}
exports.getDeviceInVehicle = getDeviceInVehicle;
function getDeviceData(transaction, device_id) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .query(`
            SELECT 
                D.device_id, 
                COALESCE(D.veh_id, '') AS veh_id, 
                D.device_serial_id, 
                COALESCE(DS.serial_id, '') AS serial_id,
                M.code_id AS device_config_type_code_id,
                COALESCE(M.value, '') AS device_config_type,
                D.create_date
            FROM Device D
            LEFT JOIN DeviceSerial DS
            ON D.device_serial_id = DS.device_serial_id
            LEFT JOIN MasterCode M
            ON D.device_config_type_code_id = M.code_id
            WHERE D.device_id = @device_id AND D.active = 1

            SELECT 
                DC.max_speed, 
                DC.idle_time, 
                DC.loop_time_engine_on_code_id, 
                COALESCE(M_loop_time_engine_on.value, '') AS loop_time_engine_on,
                DC.loop_time_engine_off_code_id, 
                COALESCE(M_loop_time_engine_off.value, '') AS loop_time_engine_off,
                DC.software_version_code_id, 
                COALESCE(M_software_version.value, '') AS software_version,
                DC.ip_address_code_id,
                COALESCE(M_ip_address.value, '') AS ip_address,
                DC.gateway_port_code_id, 
                COALESCE(M_gateway_port.value, '') AS gateway_port,
                DC.sms_server_number_code_id, 
                COALESCE(M_sms_server_number.value, '') AS sms_server_number,
                DC.sms_message_center_code_id, 
                COALESCE(M_sms_message_center.value, '') AS sms_message_center,
                COALESCE(DC.sim_serial, '') AS sim_serial, 
                COALESCE(DC.mobile_number, '') AS mobile_number, 
                DC.sim_type_code_id, 
                COALESCE(M_sim_type.value, '') AS sim_type, 
                DC.dvr_system_id, 
                DC.dvr_device_id, 
                COALESCE(DC.description, '') AS description
            FROM DeviceConfig DC
            LEFT JOIN MasterCode M_loop_time_engine_on
            ON DC.loop_time_engine_on_code_id = M_loop_time_engine_on.code_id
            LEFT JOIN MasterCode M_loop_time_engine_off
            ON DC.loop_time_engine_off_code_id = M_loop_time_engine_off.code_id
            LEFT JOIN MasterCOde M_software_version
            ON DC.software_version_code_id = M_software_version.code_id
            LEFT JOIN MasterCode M_ip_address
            ON DC.ip_address_code_id = M_ip_address.code_id
            LEFT JOIN MasterCode M_gateway_port
            ON DC.gateway_port_code_id = M_gateway_port.code_id
            LEFT JOIN MasterCode M_sms_server_number
            ON DC.sms_server_number_code_id = M_sms_server_number.code_id
            LEFT JOIN MasterCode M_sms_message_center
            ON DC.sms_message_center_code_id = M_sms_message_center.code_id
            LEFT JOIN MasterCode M_sim_type
            ON DC.sim_type_code_id = M_sim_type.code_id
            WHERE device_id = @device_id

            SELECT 
                DO.driving_license_type_code_id,
                COALESCE(M_driving_license_type.value, '') AS driving_license_type,
                DO.sos_type_code_id,
                COALESCE(M_sos_type.value, '') AS sos_type,
                DO.speed_alert_type_code_id,
                COALESCE(M_speed_alert_type.value, '') AS speed_alert_type,
                DO.temp_sensor_1,
                DO.max_temp_1,
                DO.min_temp_1,
                DO.temp_sensor_3,
                DO.max_temp_2,
                DO.min_temp_2,
                DO.temp_sensor_2,
                DO.max_temp_3,
                DO.min_temp_3,
                DO.microphone,
                DO.oil_sensor,
                DO.canbus_oil_sensor, 
                DO.engine_shut_off,
                DO.dvr_cam_type_code_id,
                COALESCE(M_dvr_cam_type.value, '') AS dvr_cam_type,
                DO.dvr_power_cable,
                DO.dvr_gpr,
                DO.dvr_gprs
            FROM DeviceOption DO
            LEFT JOIN MasterCode M_driving_license_type
            ON DO.driving_license_type_code_id = M_driving_license_type.code_id
            LEFT JOIN MasterCode M_sos_type
            ON DO.sos_type_code_id = M_sos_type.code_id
            LEFT JOIN MasterCode M_speed_alert_type
            ON DO.speed_alert_type_code_id = M_speed_alert_type.code_id
            LEFT JOIN MasterCode M_dvr_cam_type
            ON DO.dvr_cam_type_code_id = M_dvr_cam_type.code_id
            WHERE device_id = @device_id
        `);
    });
}
exports.getDeviceData = getDeviceData;
function deleteDevice(transaction, device_id, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_delete_device @device_id = @device_id, @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.deleteDevice = deleteDevice;
function createDeviceNew(transaction, device, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('veh_id', sql.INT, device.veh_id !== "" ? device.veh_id : null)
            .input('device_serial_id', sql.INT, device.device_serial_id)
            .input('package_id', sql.INT, device.package_id || null)
            .input('device_config_type_code_id', sql.INT, device.device_config_type_code_id)
            .input('action_by', sql.INT, action_by)
            .input('create_date', sql.DATETIME, datetime)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_device @veh_id = @veh_id, @device_serial_id = @device_serial_id,
                @package_id = @package_id, @device_config_type_code_id = @device_config_type_code_id, 
                @action_by = @action_by, @create_date = @create_date, @action_date = @action_date
        `);
    });
}
exports.createDeviceNew = createDeviceNew;
function createDeviceConfigNew(transaction, device_id, deviceConfig, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .input('max_speed', sql.INT, deviceConfig.max_speed)
            .input('idle_time', sql.INT, deviceConfig.idle_time)
            .input('loop_time_engine_on_code_id', sql.INT, deviceConfig.loop_time_engine_on_code_id)
            .input('loop_time_engine_off_code_id', sql.INT, deviceConfig.loop_time_engine_off_code_id)
            .input('software_version_code_id', sql.INT, deviceConfig.software_version_code_id)
            .input('ip_address_code_id', sql.INT, deviceConfig.ip_address_code_id)
            .input('gateway_port_code_id', sql.INT, deviceConfig.gateway_port_code_id)
            .input('sms_server_number_code_id', sql.INT, deviceConfig.sms_server_number_code_id)
            .input('sms_message_center_code_id', sql.INT, deviceConfig.sms_message_center_code_id)
            .input('sim_serial', sql.NVARCHAR, deviceConfig.sim_serial ? deviceConfig.sim_serial.trim() : null)
            .input('mobile_number', sql.NVARCHAR, deviceConfig.mobile_number ? deviceConfig.mobile_number.trim() : null)
            .input('sim_type_code_id', sql.INT, deviceConfig.sim_type_code_id)
            .input('network', sql.NVARCHAR, deviceConfig.network ? deviceConfig.network.trim() : null)
            .input('username', sql.NVARCHAR, deviceConfig.username ? deviceConfig.username.trim() : null)
            .input('password', sql.NVARCHAR, deviceConfig.password ? deviceConfig.password.trim() : null)
            .input('dvr_system_id', sql.NVARCHAR, deviceConfig.dvr_system_id ? deviceConfig.dvr_system_id.trim() : null)
            .input('dvr_device_id', sql.NVARCHAR, deviceConfig.dvr_device_id ? deviceConfig.dvr_device_id.trim() : null)
            .input('description', sql.NVARCHAR, deviceConfig.description ? deviceConfig.description.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_deviceConfig @device_id = @device_id, @max_speed = @max_speed, @idle_time = @idle_time, 
                @loop_time_engine_on_code_id = @loop_time_engine_on_code_id,
                @loop_time_engine_off_code_id = @loop_time_engine_off_code_id, @software_version_code_id = @software_version_code_id,
                @ip_address_code_id = @ip_address_code_id, @gateway_port_code_id = @gateway_port_code_id, @sms_server_number_code_id = @sms_server_number_code_id,
                @sms_message_center_code_id = @sms_message_center_code_id, @sim_serial = @sim_serial, @mobile_number = @mobile_number,
                @sim_type_code_id = @sim_type_code_id, @network = @network, @username = @username, @password = @password, 
                @dvr_system_id = @dvr_system_id, @dvr_device_id = @dvr_device_id, @description = @description,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createDeviceConfigNew = createDeviceConfigNew;
function createDeviceOptionNew(transaction, device_id, deviceOption, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .input('magnetic_card', sql.BIT, deviceOption.driving_license_type_code_id !== null ? 1 : 0)
            .input('driving_license_type_code_id', sql.INT, deviceOption.driving_license_type_code_id)
            .input('temp_sensor', sql.BIT, (deviceOption.temp_sensor_1 || deviceOption.temp_sensor_2 || deviceOption.temp_sensor_3) ? 1 : 0)
            .input('temp_sensor_1', sql.BIT, deviceOption.temp_sensor_1)
            .input('max_temp_1', sql.INT, deviceOption.max_temp_1)
            .input('min_temp_1', sql.INT, deviceOption.min_temp_1)
            .input('temp_sensor_2', sql.BIT, deviceOption.temp_sensor_2)
            .input('max_temp_2', sql.INT, deviceOption.max_temp_2)
            .input('min_temp_2', sql.INT, deviceOption.min_temp_2)
            .input('temp_sensor_3', sql.BIT, deviceOption.temp_sensor_3)
            .input('max_temp_3', sql.INT, deviceOption.max_temp_3)
            .input('min_temp_3', sql.INT, deviceOption.min_temp_3)
            .input('microphone', sql.BIT, deviceOption.microphone)
            .input('sos', sql.BIT, deviceOption.sos_type_code_id !== null ? 1 : 0)
            .input('sos_type_code_id', sql.INT, deviceOption.sos_type_code_id)
            .input('speed_alert', sql.BIT, deviceOption.speed_alert_type_code_id !== null ? 1 : 0)
            .input('speed_alert_type_code_id', sql.INT, deviceOption.speed_alert_type_code_id)
            .input('oil_sensor', sql.BIT, deviceOption.oil_sensor)
            .input('canbus_oil_sensor', sql.BIT, deviceOption.canbus_oil_sensor)
            .input('engine_shut_off', sql.BIT, deviceOption.engine_shut_off)
            .input('dvr_cam_type_code_id', sql.BIT, deviceOption.dvr_cam_type_code_id)
            .input('dvr_power_cable', sql.BIT, deviceOption.dvr_power_cable)
            .input('dvr_gpr', sql.BIT, deviceOption.dvr_gpr)
            .input('dvr_gprs', sql.BIT, deviceOption.dvr_gprs)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_insert_deviceOption @device_id = @device_id, @magnetic_card = @magnetic_card, 
                @driving_license_type_code_id = @driving_license_type_code_id, @temp_sensor = @temp_sensor, 
                @temp_sensor_1 = @temp_sensor_1, @max_temp_1 = @max_temp_1, @min_temp_1 = @min_temp_1,
                @temp_sensor_2 = @temp_sensor_2, @max_temp_2 = @max_temp_2, @min_temp_2 = @min_temp_2, 
                @temp_sensor_3 = @temp_sensor_3, @max_temp_3 = @max_temp_3, @min_temp_3 = @min_temp_3, @microphone = @microphone,  
                @sos = @sos, @sos_type_code_id = @sos_type_code_id, @speed_alert = @speed_alert, @speed_alert_type_code_id = @speed_alert_type_code_id, 
                @oil_sensor = @oil_sensor, @canbus_oil_sensor = @canbus_oil_sensor, @engine_shut_off = @engine_shut_off, @dvr_cam_type_code_id = @dvr_cam_type_code_id, 
                @dvr_power_cable = @dvr_power_cable, @dvr_gpr = @dvr_gpr, @dvr_gprs = @dvr_gprs,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.createDeviceOptionNew = createDeviceOptionNew;
function updateDevice(transaction, device_id, device, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .input('veh_id', sql.INT, device.veh_id !== "" ? device.veh_id : null)
            .input('device_serial_id', sql.INT, device.device_serial_id)
            .input('device_config_type_code_id', sql.INT, device.device_config_type_code_id)
            .input('action_by', sql.INT, action_by)
            .input('create_date', sql.DATETIME, device.create_date)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_device @device_id = @device_id, @veh_id = @veh_id, 
                @device_serial_id = @device_serial_id, @device_config_type_code_id = @device_config_type_code_id, 
                @action_by = @action_by, @create_date = @create_date, @action_date = @action_date
        `);
    });
}
exports.updateDevice = updateDevice;
function updateDeviceConfig(transaction, device_id, deviceConfig, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .input('max_speed', sql.INT, deviceConfig.max_speed)
            .input('idle_time', sql.INT, deviceConfig.idle_time)
            .input('loop_time_engine_on_code_id', sql.INT, deviceConfig.loop_time_engine_on_code_id)
            .input('loop_time_engine_off_code_id', sql.INT, deviceConfig.loop_time_engine_off_code_id)
            .input('software_version_code_id', sql.INT, deviceConfig.software_version_code_id)
            .input('ip_address_code_id', sql.INT, deviceConfig.ip_address_code_id)
            .input('gateway_port_code_id', sql.INT, deviceConfig.gateway_port_code_id)
            .input('sms_server_number_code_id', sql.INT, deviceConfig.sms_server_number_code_id)
            .input('sms_message_center_code_id', sql.INT, deviceConfig.sms_message_center_code_id)
            .input('sim_serial', sql.NVARCHAR, deviceConfig.sim_serial ? deviceConfig.sim_serial.trim() : null)
            .input('mobile_number', sql.NVARCHAR, deviceConfig.mobile_number ? deviceConfig.mobile_number.trim() : null)
            .input('sim_type_code_id', sql.INT, deviceConfig.sim_type_code_id)
            .input('network', sql.NVARCHAR, deviceConfig.network ? deviceConfig.network.trim() : null)
            .input('username', sql.NVARCHAR, deviceConfig.username ? deviceConfig.username.trim() : null)
            .input('password', sql.NVARCHAR, deviceConfig.password ? deviceConfig.password.trim() : null)
            .input('dvr_system_id', sql.NVARCHAR, deviceConfig.dvr_system_id ? deviceConfig.dvr_system_id.trim() : null)
            .input('dvr_device_id', sql.NVARCHAR, deviceConfig.dvr_device_id ? deviceConfig.dvr_device_id.trim() : null)
            .input('description', sql.NVARCHAR, deviceConfig.description ? deviceConfig.description.trim() : null)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_deviceConfig @device_id = @device_id, @max_speed = @max_speed, @idle_time = @idle_time, 
            @loop_time_engine_on_code_id = @loop_time_engine_on_code_id,
            @loop_time_engine_off_code_id = @loop_time_engine_off_code_id, @software_version_code_id = @software_version_code_id,
            @ip_address_code_id = @ip_address_code_id, @gateway_port_code_id = @gateway_port_code_id, @sms_server_number_code_id = @sms_server_number_code_id,
            @sms_message_center_code_id = @sms_message_center_code_id, @sim_serial = @sim_serial, @mobile_number = @mobile_number,
            @sim_type_code_id = @sim_type_code_id, @network = @network, @username = @username, @password = @password, 
            @dvr_system_id = @dvr_system_id, @dvr_device_id = @dvr_device_id, @description = @description,
            @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateDeviceConfig = updateDeviceConfig;
function updateDeviceOption(transaction, device_id, deviceOption, action_by, datetime) {
    return __awaiter(this, void 0, void 0, function* () {
        return yield transaction.request()
            .input('device_id', sql.INT, device_id)
            .input('magnetic_card', sql.BIT, deviceOption.driving_license_type_code_id !== null ? 1 : 0)
            .input('driving_license_type_code_id', sql.INT, deviceOption.driving_license_type_code_id)
            .input('temp_sensor', sql.BIT, (deviceOption.temp_sensor_1 || deviceOption.temp_sensor_2 || deviceOption.temp_sensor_3) ? 1 : 0)
            .input('temp_sensor_1', sql.BIT, deviceOption.temp_sensor_1)
            .input('max_temp_1', sql.INT, deviceOption.max_temp_1)
            .input('min_temp_1', sql.INT, deviceOption.min_temp_1)
            .input('temp_sensor_2', sql.BIT, deviceOption.temp_sensor_2)
            .input('max_temp_2', sql.INT, deviceOption.max_temp_2)
            .input('min_temp_2', sql.INT, deviceOption.min_temp_2)
            .input('temp_sensor_3', sql.BIT, deviceOption.temp_sensor_3)
            .input('max_temp_3', sql.INT, deviceOption.max_temp_3)
            .input('min_temp_3', sql.INT, deviceOption.min_temp_3)
            .input('microphone', sql.BIT, deviceOption.microphone)
            .input('sos', sql.BIT, deviceOption.sos_type_code_id !== null ? 1 : 0)
            .input('sos_type_code_id', sql.INT, deviceOption.sos_type_code_id)
            .input('speed_alert', sql.BIT, deviceOption.speed_alert_type_code_id !== null ? 1 : 0)
            .input('speed_alert_type_code_id', sql.INT, deviceOption.speed_alert_type_code_id)
            .input('oil_sensor', sql.BIT, deviceOption.oil_sensor)
            .input('canbus_oil_sensor', sql.BIT, deviceOption.canbus_oil_sensor)
            .input('engine_shut_off', sql.BIT, deviceOption.engine_shut_off)
            .input('dvr_cam_type_code_id', sql.BIT, deviceOption.dvr_cam_type_code_id)
            .input('dvr_power_cable', sql.BIT, deviceOption.dvr_power_cable)
            .input('dvr_gpr', sql.BIT, deviceOption.dvr_gpr)
            .input('dvr_gprs', sql.BIT, deviceOption.dvr_gprs)
            .input('action_by', sql.INT, action_by)
            .input('action_date', sql.DATETIME, datetime)
            .query(`
            EXEC sp_update_deviceOption @device_id = @device_id, @magnetic_card = @magnetic_card, 
                @driving_license_type_code_id = @driving_license_type_code_id, @temp_sensor = @temp_sensor, 
                @temp_sensor_1 = @temp_sensor_1, @max_temp_1 = @max_temp_1, @min_temp_1 = @min_temp_1,
                @temp_sensor_2 = @temp_sensor_2, @max_temp_2 = @max_temp_2, @min_temp_2 = @min_temp_2, 
                @temp_sensor_3 = @temp_sensor_3, @max_temp_3 = @max_temp_3, @min_temp_3 = @min_temp_3, @microphone = @microphone,  
                @sos = @sos, @sos_type_code_id = @sos_type_code_id, @speed_alert = @speed_alert, @speed_alert_type_code_id = @speed_alert_type_code_id, 
                @oil_sensor = @oil_sensor, @canbus_oil_sensor = @canbus_oil_sensor, @engine_shut_off = @engine_shut_off, @dvr_cam_type_code_id = @dvr_cam_type_code_id, 
                @dvr_power_cable = @dvr_power_cable, @dvr_gpr = @dvr_gpr, @dvr_gprs = @dvr_gprs,
                @action_by = @action_by, @action_date = @action_date
        `);
    });
}
exports.updateDeviceOption = updateDeviceOption;
