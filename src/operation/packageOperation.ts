const sql = require('mssql')
import { Package, PackageType } from "../interfaces/package"

export async function getPackageTable(transaction: any, index: number, filter: string) {
    return await transaction.request()
        .input('firstIndex', sql.INT, index)
        .input('lastIndex', sql.INT, index + 9)
        .query(`
            DECLARE @packageTable IdType
            INSERT INTO @packageTable
            EXEC sp_filterPackage

            SELECT COUNT(*) AS count_data FROM @packageTable
            EXEC sp_formatPackage @packageTable = @packageTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `)
}

export async function getPackageData(transaction: any, package_id: string) {
    return await transaction.request()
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
            EXEC sp_filterVehicle @license_plate = '%', @customer_id = NULL, @fleet_id = NULL, @package_id = @package_id, @user_id = @user_id, @person_id = NULL
            EXEC sp_formatVehicleTable @vehicleTable = @vehicleTable, @firstIndex = 0, @lastIndex = 0, @user_id = NULL

            DECLARE @deviceTable IdType
            INSERT INTO @deviceTable
            EXEC sp_filterDevice @device_id = '%', @device_serial_id = NULL, @package_id = @package_id, @vehicle_id = NULL, @checkPackage = 0
            EXEC sp_formatDeviceTable @deviceTable = @deviceTable, @firstIndex = 0, @lastIndex = 0

            DECLARE @packageHistoryTable IdType
            INSERT INTO @packageHistoryTable
            EXEC sp_filterInstallation @vehicle_id = null, @device_serial_id = null, @package_id = @package_id
            EXEC sp_formatInstallationTable @packageHistoryTable = @packageHistoryTable, @firstIndex = 0, @lastIndex = 0
        `)
}

export async function createPackageNew(transaction: any, packages: Package, vehicle_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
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
        `)
}

export async function linkPackageHistory(transaction: any, vehicle_id: string | number, new_device_id: string | number, old_device_id: string | number | null, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('new_device_id', sql.INT, new_device_id)
        .input('old_device_id', sql.INT, old_device_id)
        .input('install_date', sql.DATETIME, datetime)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_packageHistory @vehicle_id = @vehicle_id, @new_device_id = @new_device_id, 
                @old_device_id = @old_device_id, @install_date = @install_date, @action_by = @action_by, @action_date = @action_date
        `)
}

export async function unlinkPackageHistory(transaction: any, vehicle_id: string | number, device_id: string | number, description: string, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('device_id', sql.INT, device_id)
        .input('uninstall_date', sql.DATETIME, datetime)
        .input('description', sql.NVARCHAR, description)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_packageHistory @vehicle_id = @vehicle_id, @device_id = @device_id, 
                @uninstall_date = @uninstall_date, @description = @description, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

// update uninstall column in tb_packageHistory by device_serial_id and clear box
export async function unlinkPackageHistoryByDeviceSerialId(transaction: any, device_serial_id: string | number, datetime: object) {
    return await transaction.request()
        .input('device_serial_id', sql.INT, device_serial_id)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_packageHistory_byDeviceSerialId @device_serial_id, @action_date
        `)
}
export async function unlinkPackageHistoryByVehicleId(transaction: any, vehicle_id: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_packageHistory_byVehicleId @vehicle_id, @action_date
        `)
}

export async function updatePackage(transaction: any, package_id: string, packages: Package, vehicle_id: string | number, action_by: string | number, datetime: object) {
    return await transaction.request()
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
        `)
}

export async function updatePackageHistory(transaction: any, package_id: string, package_history_id: string | number) {
    return await transaction.request()
        .input('package_id', sql.INT, package_id)
        .input('package_history_id', sql.INT, package_history_id)
        .query(`
            UPDATE PackageHistory
            SET package_id = @package_id
            WHERE package_history_id = @package_history_id
        `)
}

export async function deletePackage(transaction: any, package_id: string, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('package_id', sql.INT, package_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_package @package_id = @package_id, @action_by = @action_by, @action_date = @action_date
        `)
}