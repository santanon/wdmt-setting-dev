import { getDateTime } from "../ultis/datetime"
import { DeviceType } from "../interfaces/device";
const devConfig = require('../config/dbconfig')
const sql = require('mssql')

import * as operation from "../operation/index";

async function getDeviceTable (index: number, filter: string, checkPackage: boolean) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getDeviceTable(pool, index, filter, checkPackage);

        return {
            count_data: result.recordsets[0][0].count_data,
            device: result.recordsets[1],
        }
    } catch (err) {
        throw err;
    }
}

async function getDeviceInVehicle(vehicle_id: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getDeviceInVehicle(pool, vehicle_id);

        return {
            device: result.recordsets[0],
            packageHistory: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getDeviceData(device_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getDeviceData(pool, device_id, user_id);

        return {
            device: result.recordsets[0] ? result.recordsets[0][0] : {},
            deviceConfig: result.recordsets[1] ? result.recordsets[1][0] : {},
            deviceOption: result.recordsets[2] ? result.recordsets[2][0] : {},
        }
    } catch (err) {
        throw err;
    }
}

async function deleteDevice(device_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteDevice(transaction, device_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        transaction.rollback();
        throw err;
    }
}

async function createDeviceData(body: DeviceType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let deviceResult = await operation.createDeviceNew(transaction, body.device, user_id, datetime)
        let device_id = await deviceResult.recordset[0].device_id

        await operation.createDeviceConfigNew(transaction, device_id, body.deviceConfig, user_id, datetime)
        await operation.createDeviceOptionNew(transaction, device_id, body.deviceOption, user_id, datetime)

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function updateDeviceData (device_id: string, body: DeviceType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateDevice(transaction, device_id, body.device, user_id, datetime)

        await operation.updateDeviceConfig(transaction, device_id, body.deviceConfig, user_id, datetime)
        await operation.updateDeviceOption(transaction, device_id, body.deviceOption, user_id, datetime)

        await transaction.commit();
    } catch (err) {
        console.log(err)
        await transaction.rollback();
        throw err;
    }
}

async function checkMigrateDevcie(veh_id: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await pool.request()
            .input('veh_id', sql.INT, veh_id)
            .query(`
                SELECT VM.veh_id, V.registration, V.frame_no, SP.serial_no
                FROM ZebraDB..veh_mobile VM
                LEFT JOIN ZebraDB..vehicle V
                ON V.veh_id = VM.veh_id
                LEFT JOIN ZebraDB..sim_profile SP
                ON SP.id = VM.mobile_id
                WHERE VM.veh_id = @veh_id
            `)

        return result.recordset[0]
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export default { getDeviceTable, getDeviceInVehicle, getDeviceData, deleteDevice, createDeviceData, updateDeviceData, checkMigrateDevcie }