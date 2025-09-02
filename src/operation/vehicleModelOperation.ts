const sql = require('mssql')
import { VehicleModel } from "../interfaces/vehicleModel"

export async function getVehicleModelTable(transaction: any, index: number, filter: string) {
    return await transaction.request()
        .input('filter', sql.NVARCHAR, "%" + filter.trim() + "%")
        .input('firstIndex', sql.INT, index)
        .input('lastIndex', sql.INT, index + 9)
        .query(`
            DECLARE @vehicleModelTable IdType
            INSERT INTO @vehicleModelTable 
            EXEC sp_filterVehicleModel @filter = @filter

            SELECT COUNT(*) AS count_data FROM @vehicleModelTable
            EXEC sp_formatVehicleModelTable @vehicleModelTable = @vehicleModelTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `)
}

export async function getVehicleModelData(transaction: any, vehicle_model_id: string, user_id: string | number) {
    return await transaction.request()
        .input('vehicle_model_id', sql.INT, vehicle_model_id)
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @accessible INT
            EXEC sp_access_createByNull @user_id, @accessible = @accessible OUTPUT

            IF @accessible = 1
            BEGIN
                SELECT
                    VM.vehicle_model_id,
                    COALESCE(VM.brand, '') AS brand,
                    COALESCE(VM.model, '') AS model,
                    VM.vehicle_type_code_id,
                    COALESCE(M_vehicleType.value, '') AS vehicle_type, 
                    VM.cc,
                    VM.voltage_status_code_id,
                    COALESCE(M_voltageStatus.value, '') AS voltage_status, 
                    VM.max_fuel_voltage_1,
                    VM.max_empty_voltage_1, 
                    VM.max_fuel_1, 
                    VM.max_fuel_voltage_2,
                    VM.max_empty_voltage_2, 
                    VM.max_fuel_2, 
                    VM.max_fuel_voltage_3,
                    VM.max_empty_voltage_3, 
                    VM.max_fuel_3
                FROM VehicleModel VM
                LEFT JOIN MasterCode M_vehicleType
                ON M_vehicleType.code_id = VM.vehicle_type_code_id
                LEFT JOIN MasterCode M_voltageStatus
                ON M_voltageStatus.code_id = VM.voltage_status_code_id
                WHERE VM.vehicle_model_id = @vehicle_model_id AND VM.active = 1
            END
        `)
}

export async function createVehicleModelData(transaction: any, vehicleModel: VehicleModel, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('brand', sql.NVARCHAR, vehicleModel.brand ? vehicleModel.brand.trim() : null)
        .input('model', sql.NVARCHAR, vehicleModel.model ? vehicleModel.model.trim() : null)
        .input('vehicle_type_code_id', sql.INT, vehicleModel.vehicle_type_code_id)
        .input('cc', sql.INT, vehicleModel.cc)
        .input('voltage_status_code_id', sql.INT, vehicleModel.voltage_status_code_id)
        .input('max_fuel_voltage_1', sql.DECIMAL, vehicleModel.max_fuel_voltage_1)
        .input('max_empty_voltage_1', sql.DECIMAL, vehicleModel.max_empty_voltage_1)
        .input('max_fuel_1', sql.DECIMAL, vehicleModel.max_fuel_1)
        .input('max_fuel_voltage_2', sql.DECIMAL, vehicleModel.max_fuel_voltage_2)
        .input('max_empty_voltage_2', sql.DECIMAL, vehicleModel.max_empty_voltage_2)
        .input('max_fuel_2', sql.DECIMAL, vehicleModel.max_fuel_2)
        .input('max_fuel_voltage_3', sql.DECIMAL, vehicleModel.max_fuel_voltage_3)
        .input('max_empty_voltage_3', sql.DECIMAL, vehicleModel.max_empty_voltage_3)
        .input('max_fuel_3', sql.DECIMAL, vehicleModel.max_fuel_3)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_vehicleModel @brand = @brand, @model = @model, 
                @vehicle_type_code_id = @vehicle_type_code_id, @cc = @cc, @voltage_status_code_id = @voltage_status_code_id,
                @max_fuel_voltage_1 = @max_fuel_voltage_1, @max_empty_voltage_1 = @max_empty_voltage_1, @max_fuel_1 = @max_fuel_1, 
                @max_fuel_voltage_2 = @max_fuel_voltage_2, @max_empty_voltage_2 = @max_empty_voltage_2, @max_fuel_2 = @max_fuel_2, 
                @max_fuel_voltage_3 = @max_fuel_voltage_3, @max_empty_voltage_3 = @max_empty_voltage_3, @max_fuel_3 = @max_fuel_3, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function updateVehicleModelData(transaction: any, vehicle_model_id: string, vehicleModel: VehicleModel, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_model_id', sql.INT, vehicle_model_id)
        .input('brand', sql.NVARCHAR, vehicleModel.brand ? vehicleModel.brand.trim() : null)
        .input('model', sql.NVARCHAR, vehicleModel.model ? vehicleModel.model.trim() : null)
        .input('vehicle_type_code_id', sql.INT, vehicleModel.vehicle_type_code_id)
        .input('cc', sql.INT, vehicleModel.cc)
        .input('voltage_status_code_id', sql.INT, vehicleModel.voltage_status_code_id)
        .input('max_fuel_voltage_1', sql.DECIMAL, vehicleModel.max_fuel_voltage_1)
        .input('max_empty_voltage_1', sql.DECIMAL, vehicleModel.max_empty_voltage_1)
        .input('max_fuel_1', sql.DECIMAL, vehicleModel.max_fuel_1)
        .input('max_fuel_voltage_2', sql.DECIMAL, vehicleModel.max_fuel_voltage_2)
        .input('max_empty_voltage_2', sql.DECIMAL, vehicleModel.max_empty_voltage_2)
        .input('max_fuel_2', sql.DECIMAL, vehicleModel.max_fuel_2)
        .input('max_fuel_voltage_3', sql.DECIMAL, vehicleModel.max_fuel_voltage_3)
        .input('max_empty_voltage_3', sql.DECIMAL, vehicleModel.max_empty_voltage_3)
        .input('max_fuel_3', sql.DECIMAL, vehicleModel.max_fuel_3)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_vehicleModel @vehicle_model_id = @vehicle_model_id, @brand = @brand, @model = @model, 
                @vehicle_type_code_id = @vehicle_type_code_id, @cc = @cc, @voltage_status_code_id = @voltage_status_code_id,
                @max_fuel_voltage_1 = @max_fuel_voltage_1, @max_empty_voltage_1 = @max_empty_voltage_1, @max_fuel_1 = @max_fuel_1, 
                @max_fuel_voltage_2 = @max_fuel_voltage_2, @max_empty_voltage_2 = @max_empty_voltage_2, @max_fuel_2 = @max_fuel_2, 
                @max_fuel_voltage_3 = @max_fuel_voltage_3, @max_empty_voltage_3 = @max_empty_voltage_3, @max_fuel_3 = @max_fuel_3, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function deleteVehicleModelData(transaction: any, vehicle_model_id: string, action_by: string | number, datetime: object) {
    return await transaction.request()
        .input('vehicle_model_id', sql.INT, vehicle_model_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_vehicleModel @vehicle_model_id = @vehicle_model_id, 
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function getVehicleModelBrand(transaction: any) {
    return await transaction.request()
        .query(`
            SELECT distinct brand
            FROM VehicleModel
            ORDER BY brand
        `)
}

export async function getVehicleModelModel(transaction: any, brand: string) {
    return await transaction.request()
        .input('brand', sql.NVARCHAR, brand.trim())
        .query(`
            SELECT vehicle_model_id, model
            FROM VehicleModel
            WHERE brand LIKE @brand
            ORDER BY model
        `)
}
