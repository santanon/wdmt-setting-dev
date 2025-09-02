import sql, { Int } from "mssql";
import { clientResponse } from "../ultis/returnResponse";
import { selectOilReportScript } from "../operation/reportOperation";
import { Oil } from "../interfaces/report";
import ExcelJS from "exceljs";
import path from "path";
import fs from "fs";
import { Response } from "express";
import { selectFleetAndDriverName } from "./utilsModel";
import { translate } from "../ultis/functions";

const devConfig = require("../config/dbconfig");

export const selectOilReport = async (
  veh_id: number[],
  start_time: string,
  end_time: string,
  lang: "th" | "en" | "en"
) => {
  let pool = await sql.connect(devConfig);
  let transaction = new sql.Transaction(pool);
  try {
    let result = [];
    await transaction.begin();

    for (const id of veh_id) {
      const data: sql.IResult<Oil> = await selectOilReportScript(
        transaction,
        id,
        start_time,
        end_time,
        lang
      );

      result.push(data.recordset);
    }

    await transaction.commit();

    return result;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

const formatTime = (time: string) => {
  const millSec = new Date(time).getTime();
  const milSecIn7Hour = 7 * 60 * 60 * 1000;
  const thaiTime = new Date(millSec - milSecIn7Hour).toLocaleString("en-GB");
  return thaiTime;
};

const isTime = (time: string) => {
  const regEx = new RegExp("time", "i");
  return regEx.test(time.toLowerCase());
};

export const dataToBuffer = async (
  data: { [key: string]: string | number }[][],
  vehId: number[],
  reportTitle: string,
  licensePlateList: string[],
  headers: string[],
  bodyKey: string[],
  images: string[],
  lang: "th" | "en" | "cn",
  profile_id: number,
  fuelConsumption?: string[],
  totalLiter?: number[],
  totalPrice?: number[]
) => {
  try {
    const workbook = new ExcelJS.Workbook();

    const currentPath = __dirname;
    const logoPath = "../assets/Logo.png";
    // เพิ่ม รูปลง workbook
    let resolved: string;

    resolved = path.resolve(currentPath, logoPath);

    const { Buffer } = require("node:buffer");
    const fileBuffer = Buffer.from(fs.readFileSync(resolved));
    const logo = workbook.addImage({
      buffer: fileBuffer,
      extension: "png",
    });
    for (const vehicleIndex in data) {
      if (data[vehicleIndex].length) {
        // เพิ่ม worksheet
        const worksheet = workbook.addWorksheet(licensePlateList[vehicleIndex]);

        // เพิ่ม รูป logo ลง worksheet
        worksheet.addImage(logo, {
          tl: { col: 0.5, row: 1 },
          ext: { width: 386 * 0.6, height: 232 * 0.6 },
        });

        //เพิ่ม รูป chart
        const chartImage = workbook.addImage({
          base64: images[vehicleIndex],
          extension: "png",
        });

        const chartSize = [1520, 760];
        worksheet.addImage(chartImage, {
          tl: { col: 1, row: 10 },
          ext: { width: chartSize[0] * 0.88, height: chartSize[1] * 0.88 },
        });

        // เพิ่มหัวข้อทะเบียน
        worksheet.getCell("D4").value = reportTitle;

        // แต่งหัวข้อทะเบียน
        worksheet.getCell("D4").font = {
          size: 24,
          bold: true,
        };

        // ค้นหาชื่อฟลีตและชื่อคนขับของ veh_id นั้น ๆ
        const additionalData = await selectFleetAndDriverName(
          vehId[vehicleIndex],
          lang,
          profile_id
        );

        // กลุ่มยานยนต์
        worksheet.getCell("D7").value = `${
          lang == "th" ? `กลุ่มยานยนต์` : lang == "en" ? `Fleets` : ""
        }: ${additionalData!.fleetName}`;

        // แต่งกลุ่มยานยนต์
        worksheet.getCell("D7").font = {
          size: 12,
          bold: true,
        };

        // ทะเบียน
        worksheet.getCell("C47").value = `${
          lang == "th" ? `ทะเบียน` : lang == "en" ? `License Plate` : ""
        }: ${licensePlateList[vehicleIndex] + " " + additionalData?.Province}`;

        // แต่งทะเบียน
        worksheet.getCell("C47").font = {
          bold: true,
        };

        // ชื่อผู้ขับขี่
        worksheet.getCell("E47").value = `${
          lang == "th" ? `ชื่อผู้ขับขี่` : lang == "en" ? `Driver Name` : ""
        }: ${additionalData!.driverName}`;

        // แต่งชื่อผู้ขับขี่
        worksheet.getCell("E47").font = {
          bold: true,
        };

        // ระยะทาง
        if (!isNaN(data[vehicleIndex][0].distance_km as number)) {
          worksheet.getCell("C49").value = `${
            lang == "th" ? `ระยะทาง (กม.)` : lang == "en" ? `Distance (km)` : ""
          }: ${data[vehicleIndex][data[vehicleIndex].length - 1].distance_km}`;

          // แต่งระยะทาง
          worksheet.getCell("C49").font = {
            bold: true,
          };
        }

        // อัตราการสิ้นเปลือง E49
        if (fuelConsumption) {
          worksheet.getCell("E49").value = `${
            lang == "th"
              ? `อัตราการสิ้นเปลือง`
              : lang == "en"
              ? `Fuel Consumption Ratio`
              : ""
          }: ${fuelConsumption[vehicleIndex]} ${
            lang == "th" ? "กม./ลิตร" : lang == "en" ? "km/L" : ""
          }`;

          // แต่งระยะทาง
          worksheet.getCell("E49").font = {
            bold: true,
          };
        }

        // จำนวนลิตร C51
        if (totalLiter) {
          worksheet.getCell("C51").value = `${
            lang == "th" ? `จำนวนลิตร` : lang == "en" ? `Total Liter` : ""
          }: ${totalLiter[vehicleIndex]} ${translate(
            lang,
            "ลิตร",
            "liter",
            ""
          )}`;

          // แต่งระยะทาง
          worksheet.getCell("C51").font = {
            bold: true,
          };
        }

        // ค่าน้ำมัน E51
        if (totalPrice) {
          worksheet.getCell("E51").value = `${
            lang == "th"
              ? `ค่าน้ำมันทั้งหมด`
              : lang == "en"
              ? `Total Oil Price`
              : ""
          }: ${totalPrice[vehicleIndex]} ${translate(lang, "บาท", "baht", "")}`;

          // แต่งระยะทาง
          worksheet.getCell("E51").font = {
            bold: true,
          };
        }

        //เพิ่ม row ว่าง
        for (let i = 0; i < 1; i++) {
          worksheet.addRow([]);
        }

        // เพิ่ม หัว column
        worksheet.addRow([translate(lang, "ลำดับ", "No", ""), ...headers]);

        // เพิ่ม ข้อมูล
        data[vehicleIndex].forEach((obj, i) => {
          const rowValues: (string | number)[] = [i + 1];

          bodyKey.forEach((key) => {
            const value = isTime(key)
              ? formatTime(obj[key] as string)
              : obj[key];
            rowValues.push(value);
          });

          worksheet.addRow(rowValues);
        });

        const useCols = [
          "A",
          "B",
          "C",
          "D",
          "E",
          "F",
          "G",
          "H",
          "I",
          "J",
          "K",
          "L",
          "M",
          "N",
          "O",
        ];

        // ขยาย column
        worksheet.getColumn("A").width = 7;
        for (let i = 1; i < headers.length + 1; i++) {
          worksheet.getColumn(useCols[i]).width = new RegExp(
            "location",
            "i"
          ).test(headers[i - 1].toLowerCase())
            ? 100
            : 30;
        }

        // ลำดับ row สำหรับวางจุดข้อมูล
        const startData = fuelConsumption || totalLiter || totalPrice ? 53 : 49;

        // เพิ่ม background color ให้ header
        for (let i = 0; i < headers.length + 1; i++) {
          worksheet.getCell(`${useCols[i]} + ${startData}`).fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFBFBFBF" },
          };
        }

        // เพิ่ม border ให้กับข้อมูลหลัก
        for (let i = 0; i < headers.length + 1; i++)
          for (
            let row = startData;
            row < data[vehicleIndex].length + startData + 1;
            row++
          ) {
            worksheet.getCell(`${useCols[i]} + ${row}`).border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
            worksheet.getCell(`${useCols[i]} + ${row}`).alignment = {
              vertical: "middle",
              horizontal: "center",
            };
          }
      }
    }

    // สร้าง xlsx ไฟล์
    const buffer = await workbook.xlsx.writeBuffer();

    return buffer;
  } catch (err) {
    throw err;
  }
};

// Connect db ดับเครื่องยนต์
// veh_id = ทะเบียนรถ
// evt_id = เหตุการณ์ที่เกิด /23=ดับเครื่องยนต์
async function getLogDataEngineoff(
  vehId: number[],
  startDate: string,
  endDate: string,
  parkingDuration: string,
  zoneEntryExit: string
) {
  console.log(vehId, startDate, endDate, parkingDuration, zoneEntryExit);
  try {
    const pool = await sql.connect(devConfig);

    // กำหนดค่าตัวแปรและสร้าง query
    const request = pool
      .request()
      //.input('veh_id', sql.Int, veh_ids)
      .input("startDate", sql.NVarChar, startDate)
      .input("endDate", sql.NVarChar, endDate);
    const vehId_str = vehId.join(",");
    let query = `
      SELECT 
        F.license_plate AS license_plate,
        A.local_timestamp AS S_date,
        [ZebraDB].[dbo].[GetEngineON_NextTime](A.veh_id, A.local_timestamp) AS E_date,
        (SELECT CONVERT(varchar(8), DATEADD(SECOND, DATEDIFF(SECOND, A.local_timestamp, ([ZebraDB].[dbo].[GetEngineON_NextTime](A.veh_id,A.local_timestamp))), 0), 114)) AS Difftime,
        A.namt AS Th_location,
        A.name AS En_location,
        C.distance AS Diffdistance,
        ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx), 'NOT') AS InOutZone,
        ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZoneName](A.veh_id, A.idx), 'NOT') AS NameZone,
        A.lat AS Lat,
        A.lon AS Lon,
        'https://www.google.com/maps/search/?api=1&query=' + 
        (SELECT CAST(CAST(CAST(A.lat AS FLOAT) AS DECIMAL(25,10)) AS VARCHAR(255))) + 
        ', ' + 
        (SELECT CAST(CAST(CAST(A.lon AS FLOAT) AS DECIMAL(25,10)) AS VARCHAR(255))) AS GoogleMap
      FROM 
        [ZebraDB_Log].[dbo].[log_msg] A
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_evt] B ON A.idx = B.ref_idx
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] C ON A.idx = C.ref_idx
        LEFT JOIN [WDMT_MasterData].[dbo].[Device] D ON A.veh_id = D.veh_id
        LEFT JOIN [WDMT_MasterData].[dbo].[PackageHistory] E ON D.device_id = E.device_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle] F ON E.vehicle_id = F.vehicle_id
      WHERE 
        A.veh_id IN (${vehId_str})
        AND B.evt_id = 23
        AND A.local_timestamp BETWEEN @startDate AND @endDate
    `;

    // if (zoneEntryExit && zoneEntryExit !== "ALL") {
    //   query += ` AND [ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx) COLLATE Thai_CI_AS = @zoneEntryExit`;
    //   request.input("zoneEntryExit", sql.VarChar, zoneEntryExit);
    // }
    if (zoneEntryExit) {
      if (zoneEntryExit === "ALL") {
          query += ` AND ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx), 'NOT') COLLATE Thai_CI_AS IN ('IN', 'OUT')`;
      } else {
          query += ` AND ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx), 'NOT') COLLATE Thai_CI_AS = @zoneEntryExit`;
          request.input("zoneEntryExit", sql.VarChar, zoneEntryExit);
      }
    }

    if (parkingDuration) {
      const durationSeconds = parseInt(parkingDuration, 10) * 60; // แปลงนาทีเป็นวินาที
      query += ` AND DATEDIFF(SECOND, A.local_timestamp, [ZebraDB].[dbo].[GetEngineON_NextTime](A.veh_id,A.local_timestamp)) >= ${durationSeconds}`;
    }

    //query += ` ORDER BY F.license_plate, A.local_timestamp`; // เพิ่ม ORDER BY เพื่อจัดลำดับข้อมูล

    // ดำเนินการ query และส่งผลลัพธ์กลับไป
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.log("Database query failed : ", err);
    throw err;
  }
}
export { getLogDataEngineoff };

// Connect db ความเร็วเกินกำหนด
async function getLogDataOverSpeedLimit(
  vehId: number[],
  startDate: string,
  endDate: string,
  overSpeedLimit: string
) {
  console.log(vehId, startDate, endDate, overSpeedLimit);
  try {
    // ถ้า vehId ไม่ใช่อาร์เรย์ ให้แปลงเป็นอาร์เรย์
    // if (!Array.isArray(vehId)) {
    //   vehId = [vehId];
    // }
    const pool = await sql.connect(devConfig);
    const request = pool
      .request()
      //.input('vehId', sql.Int, vehId)
      .input("startDate", sql.NVarChar, startDate)
      .input("endDate", sql.NVarChar, endDate)
      .input("overSpeedLimit", sql.Int, parseInt(overSpeedLimit)); // ใช้ sql.Int และแปลง overSpeedLimit เป็นตัวเลข
    const vehId_str = vehId.join(",");
    let query = `
      SELECT 
        F.license_plate AS license_plate
        ,ISNULL(C.evt_desc, 'LOCATION') AS EventLocation 
        ,ISNULL(B.evt_id, '0') AS EventID 
        ,A.local_timestamp AS S_date
        ,A.namt AS Th_location
        ,A.name AS En_location
        ,A.speed AS Speed
        ,A.lat AS Lat
        ,A.lon AS Lon
        ,'https://www.google.com/maps/search/?api=1&query=' 
        + (select cast(cast(cast(A.lat as float) as decimal(25,10)) as varchar(255))) 
          + ', ' 
          + (select cast(cast(cast(A.lon as float) as decimal(25,10)) as varchar(255))) AS GoogleMap
        FROM [ZebraDB_Log].[dbo].[log_msg] A
          LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_evt] B ON A.idx = B.ref_idx
          LEFT JOIN [ZebraDB].[dbo].[event] C ON B.evt_id = C.evt_id
          LEFT JOIN [WDMT_MasterData].[dbo].[Device] D ON A.veh_id = D.veh_id
          LEFT JOIN [WDMT_MasterData].[dbo].[PackageHistory] E ON D.device_id = E.device_id
          LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle] F ON E.vehicle_id = F.vehicle_id
        WHERE A.veh_id IN (${vehId_str})
          AND A.local_timestamp BETWEEN @startDate AND @endDate
    `;

    // เพิ่มเงื่อนไขสำหรับ overSpeedLimit
    // if (overSpeedLimit !== "0") {
    //   query += ` AND A.speed > @overSpeedLimit`;
    // }

    // ดำเนินการ query และส่งผลลัพธ์กลับไป
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.log("Database query failed : ", err);
    throw err;
  }
}
export { getLogDataOverSpeedLimit };

// Connect db จอดติดเครื่องยนต์
async function getLogDataIdle(
  vehId: number[],
  startDate: string,
  endDate: string,
  idleTime: string,
  zoneEntryExitidle: string
) {
  console.log(vehId, startDate, endDate, idleTime, zoneEntryExitidle);
  try {
    const pool = await sql.connect(devConfig);
    const request = pool
      .request()
      //.input('vehId', sql.Int, vehId)
      .input("startDate", sql.NVarChar, startDate)
      .input("endDate", sql.NVarChar, endDate)
      .input("idleTime", sql.Int, parseInt(idleTime)); // ใช้ sql.Int และแปลง idleTime เป็นตัวเลข
    const vehId_str = vehId.join(",");

    let query = `
      SELECT 
      DISTINCT A.local_timestamp AS S_date
          ,F.license_plate AS license_plate
          ,A.namt AS Th_location
          ,A.name AS En_location
          ,CAST([ZebraDB].[dbo].[IsEngineOnTheLastByTime](A.veh_id, A.local_timestamp) AS int) AS StatusEngine
          ,A.speed AS Speed
          ,C.distance AS Diffdistance
          ,ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx), 'NOT') AS InOutZone
          ,ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZoneName](A.veh_id, A.idx), 'NOT') AS NameZone
          ,A.lat AS Lat
          ,A.lon AS Lon
          ,'https://www.google.com/maps/search/?api=1&query=' 
          + (select cast(cast(cast(A.lat as float) as decimal(25,10)) as varchar(255))) 
            + ', ' 
            + (select cast(cast(cast(A.lon as float) as decimal(25,10)) as varchar(255))) AS GoogleMap
            FROM [ZebraDB_Log].[dbo].[log_msg] A
            LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_evt] B ON A.idx = B.ref_idx
            LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] C ON A.idx = C.ref_idx
            LEFT JOIN [WDMT_MasterData].[dbo].[Device] D ON A.veh_id = D.veh_id
            LEFT JOIN [WDMT_MasterData].[dbo].[PackageHistory] E ON D.device_id = E.device_id
            LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle] F ON E.vehicle_id = F.vehicle_id
            LEFT JOIN [ZebraDB].[dbo].[event] G ON B.evt_id = G.evt_id
          WHERE A.veh_id IN (${vehId_str})
            AND A.local_timestamp BETWEEN @startDate AND @endDate
        AND C.distance IS NOT NULL
    `;


    if (zoneEntryExitidle) {
      if (zoneEntryExitidle === "ALL") {
          query += ` AND ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx), 'NOT') COLLATE Thai_CI_AS IN ('IN', 'OUT')`;
      } else {
          query += ` AND ISNULL([ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx), 'NOT') COLLATE Thai_CI_AS = @zoneEntryExitidle`;
          request.input("zoneEntryExitidle", sql.VarChar, zoneEntryExitidle);
      }
    }

    // ดำเนินการ query และส่งผลลัพธ์กลับไป
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.log("Database query failed : ", err);
    throw err;
  }
}
export { getLogDataIdle };

// Connect db รายงานประจำวัน
async function getLogDataDaytoDay(
  vehId: number[],
  startDate: string,
  endDate: string
) {
  console.log(vehId, startDate, endDate);
  try {
    const pool = await sql.connect(devConfig);
    const request = pool
      .request()
      //.input('vehId', sql.Int, vehId)
      .input("startDate", sql.NVarChar, startDate)
      .input("endDate", sql.NVarChar, endDate);
    const vehId_str = vehId.join(",");
    let query = `
      SELECT 
      --A.veh_id,
      F.license_plate AS license_plate
      ,ISNULL(CASE 
        WHEN B.evt_id = 22 THEN 'Use'
        WHEN B.evt_id = 23 THEN 'NotUse'
        END
        , '-') AS UseVehicles
      ,A.local_timestamp AS S_date
      ,A.namt AS S_Th_location
      ,A.name AS S_En_location
      ,(SELECT local_timestamp 
      FROM [ZebraDB_Log].[dbo].[log_msg] 
      WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id)
        )AS E_date
      ,(SELECT namt 
      FROM [ZebraDB_Log].[dbo].[log_msg] 
      WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id)
        )AS E_Th_location
      ,(SELECT name 
      FROM [ZebraDB_Log].[dbo].[log_msg] 
      WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id)
        )AS E_En_location
      ,(SELECT CONVERT(varchar(8), DATEADD(SECOND, DATEDIFF(SECOND, A.local_timestamp, (SELECT local_timestamp 
                          FROM [ZebraDB_Log].[dbo].[log_msg] 
                          WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id))
        ), 0), 114))AS Difftime
      ,(SELECT TOP 1 speed 
      FROM [ZebraDB_Log].[dbo].[log_msg] 
      WHERE veh_id = A.veh_id
        AND local_timestamp BETWEEN A.local_timestamp AND (SELECT local_timestamp 
                    FROM [ZebraDB_Log].[dbo].[log_msg] 
                    WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id))
          ORDER BY speed DESC
        ) AS Max_speed
      ,(SELECT AVG(speed) FROM [ZebraDB_Log].[dbo].[log_msg] 
      WHERE veh_id = A.veh_id
        AND local_timestamp BETWEEN A.local_timestamp AND (SELECT local_timestamp 
                    FROM [ZebraDB_Log].[dbo].[log_msg] 
                    WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id))
        ) AS Avg_speed
      , (SELECT TOP 1 B2.distance 
      FROM [ZebraDB_Log].[dbo].[log_msg] A2
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] B2 ON A2.idx = B2.ref_idx
      WHERE A2.veh_id = A.veh_id 
        AND A2.local_timestamp <= A.local_timestamp
        AND B2.distance IS NOT NULL
      ORDER BY A2.local_timestamp DESC
        ) AS S_mileage
      , (SELECT TOP 1 B3.distance 
      FROM [ZebraDB_Log].[dbo].[log_msg] A3
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] B3 ON A3.idx = B3.ref_idx
      WHERE A3.veh_id = A.veh_id 
        AND A3.local_timestamp <= (SELECT local_timestamp 
              FROM [ZebraDB_Log].[dbo].[log_msg] 
              WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id))
        AND B3.distance IS NOT NULL
      ORDER BY A3.local_timestamp DESC
        ) AS E_mileage
        ,((SELECT TOP 1 B3.distance 
      FROM [ZebraDB_Log].[dbo].[log_msg] A3
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] B3 ON A3.idx = B3.ref_idx
      WHERE A3.veh_id = A.veh_id 
        AND A3.local_timestamp <= (SELECT local_timestamp 
              FROM [ZebraDB_Log].[dbo].[log_msg] 
              WHERE idx = [ZebraDB].[dbo].[GetIDXEngineONOFF_NextTime](A.veh_id, A.local_timestamp, B.evt_id))
        AND B3.distance IS NOT NULL
      ORDER BY A3.local_timestamp DESC)
      -
      (SELECT TOP 1 B2.distance 
      FROM [ZebraDB_Log].[dbo].[log_msg] A2
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] B2 ON A2.idx = B2.ref_idx
      WHERE A2.veh_id = A.veh_id 
        AND A2.local_timestamp <= A.local_timestamp
        AND B2.distance IS NOT NULL
      ORDER BY A2.local_timestamp DESC
      )
        ) AS Diffdistance
      ,[ZebraDB].[dbo].[GetPevious_InOrOutZone](A.veh_id, A.idx) AS InOutZone
      ,[ZebraDB].[dbo].[GetPevious_InOrOutZoneName](A.veh_id, A.idx) AS NameZone
      ,A.lat AS Lat
      ,A.lon AS Lon
      ,'https://www.google.com/maps/search/?api=1&query=' 
      + (select cast(cast(cast(A.lat as float) as decimal(25,10)) as varchar(255))) 
        + ', ' 
        + (select cast(cast(cast(A.lon as float) as decimal(25,10)) as varchar(255))) AS GoogleMap
        FROM [ZebraDB_Log].[dbo].[log_msg] A
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_evt] B ON A.idx = B.ref_idx
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] C ON A.idx = C.ref_idx
        LEFT JOIN [WDMT_MasterData].[dbo].[Device] D ON A.veh_id = D.veh_id
        LEFT JOIN [WDMT_MasterData].[dbo].[PackageHistory] E ON D.device_id = E.device_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle] F ON E.vehicle_id = F.vehicle_id
        LEFT JOIN [ZebraDB].[dbo].[event] G ON B.evt_id = G.evt_id
        WHERE A.veh_id IN (${vehId_str})
          AND A.local_timestamp BETWEEN @startDate AND @endDate
          AND B.evt_id IN (22,23)
    `;

    // ดำเนินการ query และส่งผลลัพธ์กลับไป
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.log("Database query failed : ", err);
    throw err;
  }
}
export { getLogDataDaytoDay };

interface Feature {
  [key: string]: unknown;
  children: Feature[];
}

export const featureToExcel = async (
  data: {
    profile_id: number;
    profile_name: string;
    featureJson: string;
  }[]
) => {
  const workbook = new ExcelJS.Workbook();

  for (const d of data) {
    const sheet = workbook.addWorksheet(d.profile_name);
    sheet.addRow(["Profile Id", "Profile Name", "Feature Name"]);

    const feature: Feature[] = JSON.parse(d.featureJson);

    const stack: Feature[] = [...feature.map((f) => ({ ...f, level: 0 }))];

    while (stack.length) {
      const f = stack.pop()!;
      sheet.addRow([
        d.profile_id,
        d.profile_name,
        " ".repeat(f.level as number) + f.title,
      ]);

      if (f.children.length) {
        for (const ff of f.children) {
          stack.push({ ...ff, level: (f.level as number) + 1 });
        }
      }
    }
  }

  const buffer = await workbook.xlsx.writeBuffer();

  return buffer;
};

export const selectFeatureByProfileId = async (profile_id: number[]) => {
  let pool = await sql.connect(devConfig);
  let t = new sql.Transaction(pool);
  try {
    await t.begin();
    const result = [];

    for (const id of profile_id) {
      const feature = await t
        .request()
        .input("profile_id", Int, id)
        .execute("select_feature_by_profile_id");
      result.push(feature.recordset[0]);
    }

    await t.commit();
    return result;
  } catch (err) {
    await t.rollback();
    throw err;
  }
};


// รายงานย้อนหลัง
async function getLogDataPlayback(
  vehId: number[],
  startDate: string,
  endDate: string,
) {
  console.log(vehId, startDate, endDate);
  try {
    const pool = await sql.connect(devConfig);

    // กำหนดค่าตัวแปรและสร้าง query
    const request = pool
      .request()
      //.input('veh_id', sql.Int, veh_ids)
      .input("startDate", sql.NVarChar, startDate)
      .input("endDate", sql.NVarChar, endDate)
    const vehId_str = vehId.join(",");
    let query = `
      WITH TEMP AS ( 
        SELECT TOP 1
            v.vehicle_id, 
            v.license_plate AS registration, 
            d.device_id, 
            d.veh_id, 
            fv.fleet_id,
            c.customer_id,
            c.customer_name, 
            p.person_id, 
            ct.value AS Tel, 
            15 AS idle_time,
            DO.oil_sensor, 
            DO.canbus_oil_sensor, 
            DO.temp_sensor_1, 
            DO.temp_sensor_2, 
            DO.temp_sensor_3
        FROM [WDMT_MasterData].[dbo].[Profile_Fleet] PF
        LEFT JOIN [WDMT_MasterData].[dbo].[Fleet_Vehicle] fv ON PF.fleet_id = fv.fleet_id
        LEFT JOIN [WDMT_MasterData].[dbo].[PackageHistory] PH ON PH.vehicle_id = fv.vehicle_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle] v ON v.vehicle_id = PH.vehicle_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Device] d ON d.device_id = PH.device_id
        LEFT JOIN [WDMT_MasterData].[dbo].[DeviceOption] DO ON DO.device_id = PH.device_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle_Customer] vc1 ON v.vehicle_id = vc1.vehicle_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Customer] c ON vc1.customer_id = c.customer_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Vehicle_Person] vp ON v.vehicle_id = vp.vehicle_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Person] p ON vp.person_id = p.person_id
        LEFT JOIN [WDMT_MasterData].[dbo].[Contact] ct ON ct.person_id = p.person_id AND ct.contact_code_id = 2
        WHERE PF.profile_id = 1
        AND v.vehicle_id IS NOT NULL 
        AND v.license_plate IS NOT NULL 
        AND d.veh_id IS NOT NULL 
    AND PH.uninstall_date IS NULL
    AND d.veh_id IN (${vehId_str})
    ),
    TEMP1 AS (
        SELECT 
            ROW_NUMBER() OVER (ORDER BY lm.veh_id, lm.idx) AS row_number, 
            v.veh_id AS vehId, 
            v.registration AS registration, 
            lm.lat AS lat, 
            lm.lon AS lon, 
            lm.local_timestamp AS timestamp,
            t.vehicle_id,
            lm.name AS en_namelocation,
            lm.namt AS th_namelocation,
            lm.speed AS speed, 
            lm.course, 
            v.max_speed AS maxSpeed, 
            ISNULL(lme.evt_id, 12) AS evtId,
            (CASE WHEN lme.evt_id IS NOT NULL THEN e.evt_desc ELSE 'LOCATION' END) AS en_evtDesc,
            (CASE WHEN lme.evt_id IS NOT NULL THEN e.evt_desc_t ELSE 'LOCATION' END) AS th_evtDesc,
            (CASE WHEN lme.evt_id IN (17, 18) 
                THEN (SELECT TOP 1 zone_desc FROM ZebraDB..zone z WHERE z.zone_id = lme.remark)
                ELSE '' END) AS zoneDesc,
            (CASE WHEN lme.evt_id = 3 
                THEN t.idle_time
                ELSE '' END) AS idleTime,
            ZebraDB.[dbo].[GetLastTemperature_LogCurNew4](lm.veh_id,lm.idx,ISNULL(t.temp_sensor_1, 0),ISNULL(t.temp_sensor_2, 0),ISNULL(t.temp_sensor_3, 0),0) AS Temperature,
            --ISNULL(lmd.distance, ZebraDB.dbo.GetLastDistance_Byidx(v.veh_id, lm.idx)) AS distance,
            (CASE 
                WHEN WDMT_MasterData.dbo.fc_checkCanbusByVehId(lm.veh_id) = 0 
                THEN ISNULL(lmd.distance, ZebraDB.dbo.GetLastDistance_Byidx(v.veh_id, lm.idx))

              WHEN WDMT_MasterData.dbo.fc_checkCanbusByVehId(lm.veh_id) = 1 AND CAST(lm.local_timestamp AS DATE) > '2025-06-26' 
                THEN ISNULL(lmd.odometer, ZebraDB.dbo.GetLastOdometer_Byidx(v.veh_id, lm.idx))

                      ELSE 
                          ISNULL(lmd.distance, ZebraDB.dbo.GetLastDistance_Byidx(v.veh_id, lm.idx))
            END) AS distance,
            t.canbus_oil_sensor,
            'N' AS tempStatus, 
            (CASE WHEN lm.speed > v.max_speed THEN 'E' ELSE 'N' END) AS speedStatus,
            ZebraDB.dbo.IsEngineOnTheLastByTime_Log(lm.veh_id, lm.local_timestamp) AS isEngineOn,
            ZebraDB.dbo.CalculateFuelLevelWithCANBUS2(
                lm.veh_id, 
                lm.local_timestamp, 
                lm.analog_level,
                t.oil_sensor,
                t.canbus_oil_sensor,
                m.fuel_status,
                m.max_empty_voltage, 
                m.max_fuel_voltage, 
                m.max_fuel,
                lm.idx
            ) AS fuel,
        lmdl.driver_name AS driver
        FROM [ZebraDB_Log].[dbo].[log_msg] lm
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_evt] lme ON lm.idx = lme.ref_idx
        LEFT JOIN [ZebraDB].[dbo].[vehicle] v ON lm.veh_id = v.veh_id
        LEFT JOIN [ZebraDB].[dbo].[model] m ON v.model = m.model_id
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_distance] lmd ON lm.idx = lmd.ref_idx
        LEFT JOIN [ZebraDB].[dbo].[event] e ON lme.evt_id = e.evt_id
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_temp] lmt ON lm.idx = lmt.ref_idx
        LEFT JOIN [ZebraDB_Log].[dbo].[log_msg_driver_licence] lmdl ON lm.idx = lmdl.ref_idx
        LEFT JOIN TEMP t ON lm.veh_id = t.veh_id
        WHERE lm.speed < 180 
        AND lm.veh_id IN (${vehId_str}) 
        AND lm.local_timestamp BETWEEN @startDate AND @endDate
    )

    SELECT *, (SELECT MAX(row_number) FROM TEMP1) AS max_item 
    FROM TEMP1
    `;

    // ดำเนินการ query และส่งผลลัพธ์กลับไป
    const result = await request.query(query);
    return result.recordset;
  } catch (err) {
    console.log("Database query failed : ", err);
    throw err;
  }
}
export { getLogDataPlayback };