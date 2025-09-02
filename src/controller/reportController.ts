import { Request, Response } from "express";
import { featureToExcel, selectFeatureByProfileId, selectOilReport } from "../model/reportModel";
import { dataToBuffer } from "../model/reportModel";
import { clientResponse } from "../ultis/returnResponse";
import { selectFleetAndDriverName } from "../model/utilsModel";
import handleJwt from "../middleware/handleJwt";
import jwt from "jsonwebtoken";
import { CustomRequest } from "../interfaces/express";
import { MSSQLError } from "mssql";
import { Console } from "console";

import {
  fetchAndProcessLogDataEngineoff,
  fetchAndProcessLogDataOverSpeedLimit,
  fetchAndProcessLogDataIdle,
  fetchAndProcessLogDataDaytoDay,
  fetchAndProcessLogDataPlayback
} from "../operation/reportOperation";

export const getOilReport = async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const veh_id: number[] = body.vehId;
    const start_time = body.startDate;
    const end_time = body.endDate;
    const lang = body.lang;

    const data = await selectOilReport(veh_id, start_time, end_time, lang);

    return res
      .status(200)
      .json(clientResponse(200, "Selected Successfully", { oil_data: data }));
  } catch (err) {
    return res
      .status(500)
      .json(
        clientResponse(
          500,
          (err as Error).message,
          err instanceof MSSQLError ? err.originalError : {}
        )
      );
  }
};

export const getOilReportBuffer = async (req: CustomRequest, res: Response) => {
  try {
    const body = req.body;
    const images = body.images;
    const lang = body.lang;
    const fuelConsumption = body.fuelConsumption;
    const licensePlateList = body.licensePlateList;
    const reportTitle = body.reportTitle;
    const headers = body.headers;
    const bodyKey = body.bodyKey;
    const totalPrice = body.totalPrice;
    const totalLiter = body.totalLiter;
    const { profile_id } = req.payload;
    const data = body.data;
    const vehId = body.vehId;

    const buffer = await dataToBuffer(
      data,
      vehId,
      reportTitle,
      licensePlateList,
      headers,
      bodyKey,
      images,
      lang,
      profile_id,
      fuelConsumption,
      totalLiter,
      totalPrice
    );

    return res
      .status(200)
      .json(clientResponse(200, "Created Excel Buffer Successfully", buffer));
  } catch (err) {
    return res
      .status(500)
      .json(clientResponse(500, (err as Error).message, {}));
  }
};

export const getAdditionalData = async (req: CustomRequest, res: Response) => {
  try {
    const vehId = Number(req.params.vehId);
    const lang = req.params.lang as "th" | "en" | "cn";
    const { profile_id } = req.payload;

    if (!vehId || !lang)
      return res
        .status(500)
        .json(clientResponse(400, "Missed some parameters", ""));

    const result = await selectFleetAndDriverName(vehId, lang, profile_id);

    return res
      .status(200)
      .json(clientResponse(200, "Selected Successfully", result));
  } catch (err) {
    return res
      .status(500)
      .json(clientResponse(500, (err as Error).message, {}));
  }
};

async function getLogDataEngineoffController(req: Request, res: Response) {
  //console.log("Received vehId:", req.body.vehId); // ตรวจสอบค่าที่ได้รับใน backend
  //console.log("Received Body:", JSON.stringify(req.body, null, 2));
  try {
    const { vehId, startDate, endDate, parkingDuration, zoneEntryExit } =
      req.body;

    const reportData = await fetchAndProcessLogDataEngineoff(
      vehId,
      startDate,
      endDate,
      parkingDuration,
      zoneEntryExit
    );

    // ตรวจสอบว่ามีข้อมูลที่ได้รับจากการ query หรือไม่
    if (reportData && reportData.length > 0) {
      // ส่งข้อมูลกลับไปที่หน้าบ้าน
      return res.status(200).json({
        result: reportData, // สมมติว่าผลลัพธ์อยู่ใน data
      });
    } else {
      // กรณีไม่มีข้อมูล
      return res.status(404).json({
        message: "No data found",
      });
    }

    //res.status(200).json(reportData);
  } catch (err) {
    console.error("Error getting report:", err);
    res.status(500).send("Error retrieving report data");
  }
  // console.log(req.body)
  // res.json("hello")
  //   const veh_id = parseInt(req.body.veh_id as string, 10);
  //   const startDate = req.query.startDate as string;
  //   const endDate = req.query.endDate as string;

  //   const parkingDuration = req.query.parkingDuration as string;
  //   const zoneEntryExit = req.query.zoneEntryExit as string;
  // try{
  //   const data = await fetchAndProcessLogData(veh_id, startDate, endDate, parkingDuration, zoneEntryExit);
  //       res.json(data);
  // }catch(err){
  //   res.status(500).send('Error retrieving log data')
  // }
}
export { getLogDataEngineoffController };

export const getLogDataOverSpeedLimitController = async (
  req: Request,
  res: Response
) => {
  const { vehId, startDate, endDate, overSpeedLimit } = req.body;

  try {
    const logReportOverSpeedLimit = await fetchAndProcessLogDataOverSpeedLimit(
      vehId,
      startDate,
      endDate,
      overSpeedLimit
    );

    // ตรวจสอบว่ามีข้อมูลที่ได้รับจากการ query หรือไม่
    if (logReportOverSpeedLimit && logReportOverSpeedLimit.length > 0) {
      // ส่งข้อมูลกลับไปที่หน้าบ้าน
      return res.status(200).json({
        result: logReportOverSpeedLimit, // สมมติว่าผลลัพธ์อยู่ใน data
      });
    } else {
      // กรณีไม่มีข้อมูล
      return res.status(404).json({
        message: "No data found",
      });
    }
    //res.status(200).json(logReportOverSpeedLimit);
  } catch (err) {
    console.error("Error getting report:", err);
    res.status(500).send("Error retrieving report data");
  }
};

export const getLogDataIdleController = async (req: Request, res: Response) => {
  const { vehId, startDate, endDate, idleTime, zoneEntryExitidle } = req.body;

  try {
    const logReportIdle = await fetchAndProcessLogDataIdle(
      vehId,
      startDate,
      endDate,
      idleTime,
      zoneEntryExitidle
    );
    // ตรวจสอบว่ามีข้อมูลที่ได้รับจากการ query หรือไม่
    if (logReportIdle && logReportIdle.length > 0) {
      // ส่งข้อมูลกลับไปที่หน้าบ้าน
      return res.status(200).json({
        result: logReportIdle, // สมมติว่าผลลัพธ์อยู่ใน data
      });
    } else {
      // กรณีไม่มีข้อมูล
      return res.status(404).json({
        message: "No data found",
      });
    }
    //res.status(200).json(logReportIdle);
  } catch (err) {
    console.error("Error getting report:", err);
    res.status(500).send("Error retrieving report data");
  }
};

export const getLogDataDaytoDayController = async (
  req: Request,
  res: Response
) => {
  const { vehId, startDate, endDate } = req.body;

  try {
    const logReportDaytoDay = await fetchAndProcessLogDataDaytoDay(
      vehId,
      startDate,
      endDate
    );
    // ตรวจสอบว่ามีข้อมูลที่ได้รับจากการ query หรือไม่
    if (logReportDaytoDay && logReportDaytoDay.length > 0) {
      // ส่งข้อมูลกลับไปที่หน้าบ้าน
      return res.status(200).json({
        result: logReportDaytoDay, // สมมติว่าผลลัพธ์อยู่ใน data
      });
    } else {
      // กรณีไม่มีข้อมูล
      return res.status(404).json({
        message: "No data found",
      });
    }
    //res.status(200).json(logReportDaytoDay);
  } catch (err) {
    console.error("Error getting report:", err);
    res.status(500).send("Error retrieving report data");
  }
};

export const getFeatureExcel = async (req: Request, res: Response) => {
  try {
    const profile_id = req.body.profile_id;

    const feature = await selectFeatureByProfileId(profile_id);

    const buffer = await featureToExcel(feature);

    return res
      .status(200)
      .json({ status: 200, message: "Get Succ", response: buffer });
  } catch (err) {
    return res
      .status(500)
      .json({ status: 500, message: (err as Error).message, response: err });
  }
};


async function getLogDataPlaybackController(req: Request, res: Response) {
  //console.log("Received vehId:", req.body.vehId); // ตรวจสอบค่าที่ได้รับใน backend
  //console.log("Received Body:", JSON.stringify(req.body, null, 2));
  try {
    const { vehId, startDate, endDate} =
      req.body;

    const reportData = await fetchAndProcessLogDataPlayback(
      vehId,
      startDate,
      endDate
    );

    // ตรวจสอบว่ามีข้อมูลที่ได้รับจากการ query หรือไม่
    if (reportData && reportData.length > 0) {
      // ส่งข้อมูลกลับไปที่หน้าบ้าน
      return res.status(200).json({
        result: reportData, // สมมติว่าผลลัพธ์อยู่ใน data
      });
    } else {
      // กรณีไม่มีข้อมูล
      return res.status(404).json({
        message: "No data found",
      });
    }

    //res.status(200).json(reportData);
  } catch (err) {
    console.error("Error getting report:", err);
    res.status(500).send("Error retrieving report data");
  }
}
export { getLogDataPlaybackController };