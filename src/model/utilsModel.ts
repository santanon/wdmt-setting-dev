import sql, { IResult } from "mssql";
import { Response } from "express";
import { clientResponse } from "../ultis/returnResponse";

const devConfig = require("../config/dbconfig");

export const selectFleetAndDriverName = async (
  vehId: number,
  lang: "th" | "en" | "cn",
  profile_id: number
) => {
  try {
    const pool = await sql.connect(devConfig);
    const result: IResult<{
      fleetName: string;
      driverName: string;
      Province: string;
    }> = await pool
      .request()
      .input("vehId", sql.Int, vehId)
      .input("profileId", sql.Int, profile_id)
      .input("lang", sql.NVarChar, lang)
      .query(`
            SELECT 
            ISNULL(STUFF((SELECT ', ' + f.fleet_desc
                        FROM ZebraDB..fleet f
                        INNER JOIN ZebraDB..fleet_vehicle fv ON f.fleet_id = fv.fleet_id AND fv.veh_id = @vehId
						INNER JOIN WDMT_MasterData..Fleet wf ON f.fleet_id = wf.ref_fleet_id AND wf.active = 1
						INNER JOIN WDMT_MasterData..Profile_Fleet pf ON pf.fleet_id = wf.fleet_id AND profile_id = @profileId
                        FOR XML PATH('')), 1, 2, ' '), '') AS fleetName,

            ISNULL(STUFF((SELECT ', ' + s.name
                    FROM ZebraDB..veh_drv vd
                    INNER JOIN ZebraDB..staff s ON vd.driver_id = s.user_id AND vd.veh_id = @vehId
                    FOR XML PATH('')), 1, 2, ' '), '') AS driverName,
            
            ISNULL((SELECT TOP 1 CASE 
              WHEN @lang = 'th' THEN pd.thdesc
                ELSE pd.endesc
              END 
            FROM ZebraDB..vehicle v
            INNER JOIN ZebraDB..Parameter_D pd 
              ON v.province = pd.prmcde AND v.veh_id = @vehId
            ORDER BY v.veh_id), '') AS Province
      `);

    return result.recordset[0];
  } catch (err) {
    throw err;
  }
};
