import { getDateTime } from "../ultis/datetime"
const devConfig = require('../config/dbconfig')
const sql = require('mssql')

import * as operation from "../operation/index"

async function getDeviceManageTable (index: number, filter: string) {
    try {
        let pool = await sql.connect(devConfig);
        let result = await operation.getDeviceManageTable(pool, index, filter);

        return {
            count_data: result.recordsets[0][0].count_data,
            device: result.recordsets[1],
        }
    } catch (err) {
        throw err;
    }
}

export default {
    getDeviceManageTable
}