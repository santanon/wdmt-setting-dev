import { getDateTime } from "../ultis/datetime";
import { VehicleModelType } from "../interfaces/vehicleModel";
const devConfig = require("../config/dbconfig")
const sql = require("mssql")

import * as operation from "../operation/index"

async function getVehicleModelTable(index: number, filter: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleModelTable(pool, index, filter);

        return {
            count_data: result.recordsets[0][0].count_data,
            vehicleModel: result.recordsets[1],
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getVehicleModelData(vehicle_model_id: string, user_id: string | number) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleModelData(pool, vehicle_model_id, user_id);
        
        return {
            vehicleModel: result.recordsets[0] ? result.recordsets[0][0] : {},
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function createVehicleModelData(body: VehicleModelType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.createVehicleModelData(transaction, body.vehicleModel, user_id, datetime)

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function updateVehicleModelData(vehicle_model_id: string, body: VehicleModelType, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();

        await operation.updateVehicleModelData(transaction, vehicle_model_id, body.vehicleModel, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function deleteVehicleModelData(vehicle_model_id: string, user_id: string | number) {
    let transaction;
    try {
        let datetime = getDateTime();
        let pool = await sql.connect(devConfig);
        transaction = pool.transaction();
        await transaction.begin();
        
        await operation.deleteVehicleModelData(transaction, vehicle_model_id, user_id, datetime);

        await transaction.commit();
    } catch (err) {
        console.log(err);
        await transaction.rollback();
        throw err;
    }
}

async function getVehicleModelBrand() {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleModelBrand(pool);

        return {
            brands: result.recordsets[0]
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

async function getVehicleModelModel(brand: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getVehicleModelModel(pool, brand);

        return {
            models: result.recordsets[0]
        }
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export default { getVehicleModelTable, getVehicleModelData, createVehicleModelData, updateVehicleModelData, deleteVehicleModelData, getVehicleModelBrand, getVehicleModelModel }