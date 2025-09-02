const sql = require('mssql')

export async function getLatestVehIdConsolidate(transaction: any) {
    return await transaction.request()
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
        `)
}

export async function getFleetCustomerConsolidate(transaction: any, customerCode: string, boxId: string) {
    return await transaction.request()
        .input('customerCode', sql.NVARCHAR, customerCode)
        .input('boxId', sql.NVARCHAR, boxId)
        .query(`
            SELECT customer_id, fleet_id
            FROM [ConsolidateDB]..venders
            WHERE vender_code = @customerCode

            SELECT device_serial_id
            FROM DeviceSerial
            WHERE serial_id = @boxId
        `)
}

export async function getFleetVehicleConsolidateByVehicleId(transaction: any, vehicle_id: string | number) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .query(`
            SELECT fleet_id
            FROM Fleet_Vehicle
            WHERE vehicle_id = @vehicle_id
        `)
}

export async function getFleetVehicleConsolidateByDeviceSerialId(transaction: any, device_serial_id: string | number) {
    return await transaction.request()
        .input('device_serial_id', sql.INT, device_serial_id)
        .query(`
            SELECT vehicle_id
            FROM PackageHistory
            WHERE uninstall_date IS NULL AND device_id IN (
                SELECT device_id
                FROM Device
                WHERE device_serial_id = @device_serial_id
            )
        `)
}

export async function checkExistVehicleDeviceSerialConnected(transaction: any, vehicle_id: string | number, device_serial_id: string | number) {
    return await transaction.request()
        .input('vehicle_id', sql.INT, vehicle_id)
        .input('device_serial_id', sql.INT, device_serial_id)
        .query(`
            SELECT 1 AS result
            FROM PackageHistory PH
            LEFT JOIN Device D ON D.device_id = PH.device_id
            WHERE PH.vehicle_id = @vehicle_id AND D.device_serial_id = @device_serial_id AND PH.uninstall_date IS NULL
        `)
}

export async function createMboxStatus(transaction: any, veh_id: string | number, datetime: object) {
    return await transaction.request()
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
        `)
}

export async function updateVehIdVenderVehicles(transaction: any, veh_id: string | number | null, boxId: string, chassisNo: string) {
    return await transaction.request()
        .input('veh_id', sql.INT, veh_id)
        .input('boxId', sql.NVARCHAR, boxId)
        .input('chassisNo', sql.NVARCHAR, chassisNo)
        .query(`
            IF @veh_id IS NULL 
            BEGIN
                DECLARE @device_id INT = (SELECT TOP(1) device_id FROM DeviceConfig WHERE description = @boxId ORDER BY device_id DESC)
                SET @veh_id = (SELECT veh_id FROM Device WHERE device_id = @device_id)
            END

            UPDATE [ConsolidateDB]..vender_vehicles
            SET veh_id = @veh_id
            WHERE box_id = @boxId AND chassis_no = @chassisNo

            DECLARE @status NVARCHAR(1) = (SELECT status FROM [ConsolidateDB]..vender_vehicles where box_id = @boxId AND chassis_no = @chassisNo)
            IF @status IS NULL OR @status = 'A'
            BEGIN
                UPDATE [ConsolidateDB]..vender_vehicles
                SET status = 'A'
                WHERE box_id = @boxId AND chassis_no = @chassisNo
            END
        `)
}