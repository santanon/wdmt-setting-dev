const devConfig = require('../config/dbconfig')
const sql = require('mssql')
import { getDateTime } from "../ultis/datetime"
import { NotificationType } from "../interfaces/notification"

import * as operation from "../operation/index"

async function getNotificationTable(fleet_id: string | number, evt_id: string | number, index: number, filter: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getNotificationTable(pool, index, filter, fleet_id, evt_id);

        return {
            count_data: result.recordsets[0][0].count_data,
            notification: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getNotificationData(id: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getNotificationData(pool, id);

        return {
            notification: result.recordsets[0][0],
            vehicle: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function createNotificationData(body: NotificationType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        // for (const vehicle_id of body.vehicleExist) {
        //     for (const group_id of body.notification.group_id) {
        //         for (const no_day of body.notification.no_day.sort()) {
        //             await operation.createNotificationNew(transaction, body.notification, group_id, no_day, vehicle_id, user_id, datetime);
        //         }
        //     }
        // }
        if (body.notification.group_id.length) {
            for (const vehicle_id of body.vehicleExist) {
                for (const group_id of body.notification.group_id) {
                    for (const no_day of body.notification.no_day.sort()) {
                        await operation.createNotificationNew(transaction, body.notification, group_id, no_day, vehicle_id, user_id, datetime);
                    }
                }
            }
        } else {
            for (const vehicle_id of body.vehicleExist) {
                for (const no_day of body.notification.no_day.sort()) {
                    await operation.createNotificationNew(
                        transaction,
                        body.notification,
                        null,
                        no_day,
                        vehicle_id,
                        user_id,
                        datetime
                    );
                }
            }
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function updateNotificationData(id: string, body: NotificationType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateNotification(transaction, id, body.notification, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        transaction.rollback();
        throw err;
    }
}

async function deleteNotificationData(id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deleteNotificationData(transaction, id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function getEventName() {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getEventName(pool);

        return {
            events: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getLineName(profile_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getLineName(pool, profile_id);

        return {
            lines: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getZoneName(profile_id: string | number, fleet_id: string | null) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getZoneName(pool, profile_id, fleet_id);

        return {
            zone: result.recordsets[0],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function checkDeviceConnected(vehicleIdString: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.checkDeviceConnected(pool, vehicleIdString);

        return result.recordset;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export default { 
    getNotificationTable, 
    getNotificationData, 
    createNotificationData, 
    updateNotificationData, 
    deleteNotificationData, 
    getEventName, 
    getLineName, 
    getZoneName, 
    checkDeviceConnected 
};