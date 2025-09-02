const sql = require('mssql')
import { MasterCode } from "../interfaces/masterCode"

export async function getMasterCode(transaction: any, category: string, classes: string) {
    return await transaction.request()
        .input('category', sql.NVARCHAR, category ? category.trim() : "%")
        .input('class', sql.NVARCHAR, classes ? classes.trim() : "%")
        .query(`
            SELECT 
                code_id,
                COALESCE(category, 'null') AS category,
                COALESCE(class, 'null') AS class,
                COALESCE(value, 'null') AS value,
                active
            FROM MasterCode
            WHERE category LIKE @category ${classes === undefined ? "" : `AND class ${classes === "null" ? "IS NULL" : "LIKE @class"}`} AND active = 1
        `)
}

export async function getMasterCodeTable(transaction: any, index: number, filter: string) {
    return await transaction.request()
        .input('value', sql.NVARCHAR, "%" + filter.trim() + "%")
        .input('firstIndex', sql.INT, index)
        .input('lastIndex', sql.INT, index + 9)
        .query(`
            DECLARE @masterCodeTable IdType
            INSERT INTO @masterCodeTable
            EXEC sp_filterMasterCode @value = @value

            SELECT COUNT(*) AS count_data FROM @masterCodeTable
            EXEC sp_formatMasterCode @masterCodeTable = @masterCodeTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `)
}

export async function getMasterCodeData(transaction: any, code_id: string, user_id: string | number) {
    return await transaction.request()
        .input('code_id', sql.INT, code_id)
        .input('user_id', sql.INT, user_id)
        .query(`
            DECLARE @accessible INT
            EXEC sp_access_createByNull @user_id, @accessible = @accessible OUTPUT

            IF @accessible = 1
            BEGIN
                SELECT
                    code_id, category, 
                    COALESCE(class, 'null') AS class, 
                    COALESCE(value, 'null') AS value
                FROM MasterCode
                WHERE code_id = @code_id AND active  = 1
            END
        `)
}

export async function createMasterCodeData(transaction: any, masterCode: MasterCode, action_by: string | number, datetime: object) {
    return transaction.request()
        .input('category', sql.NVARCHAR, masterCode.category !== "" ? masterCode.category : null)
        .input('class', sql.NVARCHAR, masterCode.class !== "null" ? masterCode.class : null)
        .input('value', sql.NVARCHAR, masterCode.value ? masterCode.value.trim() : null)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_insert_masterCode @category = @category, @class = @class, @value = @value,
                @action_by = @action_by, @action_date = @action_date
        `)
}

export async function updateMasterCodeData(transaction: any, code_id: string, masterCode: MasterCode, action_by: string | number, datetime: object) {
    return transaction.request()
        .input('code_id', sql.INT, code_id)
        .input('category', sql.NVARCHAR, masterCode.category !== "" ? masterCode.category : null)
        .input('class', sql.NVARCHAR, masterCode.class !== "null" ? masterCode.class : null)
        .input('value', sql.NVARCHAR, masterCode.value ? masterCode.value.trim() : null)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_update_masterCode @code_id = @code_id, @category = @category, 
                @class = @class, @value = @value, @action_by = @action_by, 
                @action_date = @action_date
        `)
}

export async function deleteMasterCode(transaction: any, code_id: string, action_by: string | number, datetime: object) {
    return transaction.request()
        .input('code_id', sql.INT, code_id)
        .input('action_by', sql.INT, action_by)
        .input('action_date', sql.DATETIME, datetime)
        .query(`
            EXEC sp_delete_masterCode @code_id = @code_id, @action_by = @action_by, @action_date = @action_date
        `)
}

export async function getMasterCodeCategory(transaction: any) {
    return await transaction.request()
        .query(`
            SELECT category
            FROM MasterCode
            WHERE active = 1
            GROUP BY category
        `)
}

export async function getMasterCodeClass(transaction: any, category: string) {
    return await transaction.request()
        .input('category', sql.NVARCHAR, category)
        .query(`
            SELECT COALESCE(class, 'null') AS class
            FROM MasterCode
            WHERE category LIKE @category AND active = 1
            GROUP BY class
        `)
}