const sql = require('mssql')
import { Device } from "../interfaces/deviceManage"

export async function getDeviceManageTable(transaction: any, index: number, filter: string) {
    return await transaction.request()
        .input('veh_id', sql.NVARCHAR, filter ? filter.trim() : null)
        .input('firstIndex', sql.INT, index)
        .input('lastIndex', sql.INT, index + 9)
        .query(`
            DECLARE @deviceManageTable IdType2
            INSERT INTO @deviceManageTable
            EXEC sp_filterDeviceManagement @veh_id = @veh_id

            SELECT COUNT(*) AS count_data FROM @deviceManageTable
            EXEC sp_formatDeviceManagementTable @deviceManageTable = @deviceManageTable, @firstIndex = @firstIndex, @lastIndex = @lastIndex
        `)
}
