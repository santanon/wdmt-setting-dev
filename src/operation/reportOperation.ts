import { Transaction } from "mssql";
import sql from "mssql";
import { Oil } from "../interfaces/report";
import fs from "fs";
import ExcelJS from "exceljs";
import path from "path";
import { getLogDataEngineoff, getLogDataOverSpeedLimit, getLogDataIdle, getLogDataDaytoDay, getLogDataPlayback } from "../model/reportModel";


export const selectOilReportScript = async (
  transaction: Transaction,
  id: number,
  start_time: string,
  end_time: string,
  lang: "th" | "en" | "cn"
) => {
  return await transaction
    .request()
    .input("veh_id", sql.Int, id)
    .input("start_time", sql.NVarChar, start_time)
    .input("end_time", sql.NVarChar, end_time)
    .input("lang", sql.VarChar, lang)
    .query(
      "EXEC WDMT_MasterData..sp_select_oil_report @veh_id, @start_time, @end_time, @lang"
    );
};


export const fetchAndProcessLogDataEngineoff = async (vehId: number[], startDate: string, endDate: string, parkingDuration: string, zoneEntryExit: string) => {
  const data = await getLogDataEngineoff(vehId, startDate, endDate, parkingDuration, zoneEntryExit);
  return data;
};

export const fetchAndProcessLogDataOverSpeedLimit = async (vehId: number[], startDate: string, endDate: string, overSpeedLimit: string) => {
  const data = await getLogDataOverSpeedLimit(vehId, startDate, endDate, overSpeedLimit);
  return data;
};

export const fetchAndProcessLogDataIdle = async (vehId: number[], startDate: string, endDate: string, idleTime: string, zoneEntryExitidle: string) => {
  const data = await getLogDataIdle(vehId, startDate, endDate, idleTime, zoneEntryExitidle);
  return data;
};

export const fetchAndProcessLogDataDaytoDay = async (vehId: number[], startDate: string, endDate: string) => {
  const data = await getLogDataDaytoDay(vehId, startDate, endDate);
  return data;
};

export const fetchAndProcessLogDataPlayback = async (vehId: number[], startDate: string, endDate: string) => {
  const data = await getLogDataPlayback(vehId, startDate, endDate);
  return data;
};