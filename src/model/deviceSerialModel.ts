import { getDateTime } from "../ultis/datetime"
import { DeviceSerialType } from "../interfaces/deviceSerial"
const devConfig = require('../config/dbconfig')
const sql = require('mssql')

import * as operation from "../operation/index"

async function getDeviceSerialTable(index: number, filter: string) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getDeviceSerialTable(pool, index, filter);

        return {
            count_data: result.recordsets[0][0].count_data,
            deviceSerial: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getDeviceSerialId(type: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getDeviceSerialId(pool, type, user_id);

        return {
            deviceSerials: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getDeviceSerialData(device_serial_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig)
        let result = await operation.getDeviceSerialData(pool, device_serial_id, user_id);

        return {
            deviceSerial: result.recordsets[0] ? result.recordsets[0][0] : {},
            device: result.recordsets[1] ? result.recordsets[1] : [],
            installation: result.recordsets[2] ? result.recordsets[2] : [],
        };
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function deleteDeviceSerial(device_serial_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteDeviceSerial(transaction, device_serial_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        transaction.rollback();
        throw err;
    }
}

async function createDeviceSerialData(body: DeviceSerialType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let deviceSerialResult = await operation.createDeviceSerialNew(transaction, body.deviceSerial, user_id, datetime)
        let device_serial_id = deviceSerialResult.recordset[0].device_serial_id

        for (const device of body.deviceNew) {
            let deviceWithDeviceSerialId = device
            deviceWithDeviceSerialId.device['device_serial_id'] = device_serial_id

            let deviceResult = await operation.createDeviceNew(transaction, deviceWithDeviceSerialId.device, user_id, datetime)
            let device_id = deviceResult.recordset[0].device_id

            await operation.createDeviceConfigNew(transaction, device_id, deviceWithDeviceSerialId.deviceConfig, user_id, datetime)
            await operation.createDeviceOptionNew(transaction, device_id, device.deviceOption, user_id, datetime)
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function updateDeviceSerialData(device_serial_id: string, body: DeviceSerialType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateDeviceSerial(transaction, device_serial_id, body.deviceSerial, user_id, datetime)

        for (const device of body.deviceNew) {
            let deviceWithDeviceSerialId = device
            deviceWithDeviceSerialId.device['device_serial_id'] = parseInt(device_serial_id)

            let deviceResult = await operation.createDeviceNew(transaction, deviceWithDeviceSerialId.device, user_id, datetime)
            let device_id = deviceResult.recordset[0].device_id

            await operation.createDeviceConfigNew(transaction, device_id, deviceWithDeviceSerialId.deviceConfig, user_id, datetime)
            await operation.createDeviceOptionNew(transaction, device_id, device.deviceOption, user_id, datetime)
        }
        for (const device of body.deviceDelete) {
            await operation.deleteDevice(transaction, device, user_id, datetime)
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

export default { getDeviceSerialTable, getDeviceSerialId, getDeviceSerialData, deleteDeviceSerial, createDeviceSerialData, updateDeviceSerialData }