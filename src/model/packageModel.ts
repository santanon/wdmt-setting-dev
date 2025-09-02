const devConfig = require('../config/dbconfig')
const sql = require('mssql')
import { getDateTime } from "../ultis/datetime";

import * as operation from "../operation/index"
import { PackageType } from "../interfaces/package";

async function getPackageTable(index: number, filter: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getPackageTable(pool, index, filter)

        return {
            count_date: result.recordsets[0][0].count_data,
            package: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getPackageData(package_id: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getPackageData(pool, package_id);

        return {
            package: result.recordsets[0][0],
            vehicle: result.recordsets[1],
            device: result.recordsets[2],
            installation: result.recordsets[3],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function createPackageData(body: PackageType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        let packageResult = await operation.createPackageNew(transaction, body.package, body.vehicleCurrent[0], user_id, datetime);
        let package_id = packageResult.recordset[0].package_id

        for (const packageHistory of body.packageHistoryCurrent) {
            await operation.updatePackageHistory(transaction, package_id, packageHistory)
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function updatePackageData(package_id: string, body: PackageType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updatePackage(transaction, package_id, body.package, body.vehicleCurrent[0], user_id, datetime);

        for (const packageHistory of body.packageHistoryCurrent) {
            await operation.updatePackageHistory(transaction, package_id, packageHistory)
        }

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function deletePackageData(package_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.deletePackage(transaction, package_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }


}

export default { getPackageTable, getPackageData, createPackageData, updatePackageData, deletePackageData };