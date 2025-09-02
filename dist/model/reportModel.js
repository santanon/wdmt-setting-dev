"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dataToBuffer = exports.selectOilReport = void 0;
const mssql_1 = __importDefault(require("mssql"));
const reportOperation_1 = require("../operation/reportOperation");
const exceljs_1 = __importDefault(require("exceljs"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const utilsModel_1 = require("./utilsModel");
const functions_1 = require("../ultis/functions");
const devConfig = require("../config/dbconfig");
const selectOilReport = (veh_id, start_time, end_time, lang) => __awaiter(void 0, void 0, void 0, function* () {
    let pool = yield mssql_1.default.connect(devConfig);
    let transaction = new mssql_1.default.Transaction(pool);
    try {
        let result = [];
        yield transaction.begin();
        for (const id of veh_id) {
            const data = yield (0, reportOperation_1.selectOilReportScript)(transaction, id, start_time, end_time, lang);
            result.push(data.recordset);
        }
        yield transaction.commit();
        return result;
    }
    catch (err) {
        yield transaction.rollback();
        throw err;
    }
});
exports.selectOilReport = selectOilReport;
const formatTime = (time) => {
    const millSec = new Date(time).getTime();
    const milSecIn7Hour = 7 * 60 * 60 * 1000;
    const thaiTime = new Date(millSec - milSecIn7Hour).toLocaleString("en-GB");
    return thaiTime;
};
const isTime = (time) => {
    const regEx = new RegExp("time", "i");
    return regEx.test(time.toLowerCase());
};
const dataToBuffer = (data, vehId, reportTitle, licensePlateList, headers, bodyKey, images, lang, profile_id, fuelConsumption, totalLiter, totalPrice) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const workbook = new exceljs_1.default.Workbook();
        const currentPath = __dirname;
        const logoPath = "../assets/Logo.png";
        // เพิ่ม รูปลง workbook
        let resolved;
        resolved = path_1.default.resolve(currentPath, logoPath);
        const logo = workbook.addImage({
            buffer: fs_1.default.readFileSync(resolved),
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
                worksheet.addImage(chartImage, "B10:H45");
                // เพิ่มหัวข้อทะเบียน
                worksheet.getCell("D4").value = reportTitle;
                // แต่งหัวข้อทะเบียน
                worksheet.getCell("D4").font = {
                    size: 24,
                    bold: true,
                };
                // ค้นหาชื่อฟลีตและชื่อคนขับของ veh_id นั้น ๆ
                const additionalData = yield (0, utilsModel_1.selectFleetAndDriverName)(vehId[vehicleIndex], lang, profile_id);
                // กลุ่มยานยนต์
                worksheet.getCell("D7").value = `${lang == "th" ? `กลุ่มยานยนต์` : lang == "en" ? `Fleets` : ""}: ${additionalData.fleetName}`;
                // แต่งกลุ่มยานยนต์
                worksheet.getCell("D7").font = {
                    size: 12,
                    bold: true,
                };
                // ทะเบียน
                worksheet.getCell("C47").value = `${lang == "th" ? `ทะเบียน` : lang == "en" ? `License Plate` : ""}: ${licensePlateList[vehicleIndex] + " " + (additionalData === null || additionalData === void 0 ? void 0 : additionalData.Province)}`;
                // แต่งทะเบียน
                worksheet.getCell("C47").font = {
                    bold: true,
                };
                // ชื่อผู้ขับขี่
                worksheet.getCell("E47").value = `${lang == "th" ? `ชื่อผู้ขับขี่` : lang == "en" ? `Driver Name` : ""}: ${additionalData.driverName}`;
                // แต่งชื่อผู้ขับขี่
                worksheet.getCell("E47").font = {
                    bold: true,
                };
                // ระยะทาง
                if (!isNaN(data[vehicleIndex][0].distance_km)) {
                    worksheet.getCell("C49").value = `${lang == "th" ? `ระยะทาง (กม.)` : lang == "en" ? `Distance (km)` : ""}: ${data[vehicleIndex][data[vehicleIndex].length - 1].distance_km}`;
                    // แต่งระยะทาง
                    worksheet.getCell("C49").font = {
                        bold: true,
                    };
                }
                // อัตราการสิ้นเปลือง E49
                if (fuelConsumption) {
                    worksheet.getCell("E49").value = `${lang == "th"
                        ? `อัตราการสิ้นเปลือง`
                        : lang == "en"
                            ? `Fuel Consumption Ratio`
                            : ""}: ${fuelConsumption[vehicleIndex]} ${lang == "th" ? "กม./ลิตร" : lang == "en" ? "km/L" : ""}`;
                    // แต่งระยะทาง
                    worksheet.getCell("E49").font = {
                        bold: true,
                    };
                }
                // จำนวนลิตร C51
                if (totalLiter) {
                    worksheet.getCell("C51").value = `${lang == "th" ? `จำนวนลิตร` : lang == "en" ? `Total Liter` : ""}: ${totalLiter[vehicleIndex]} ${(0, functions_1.translate)(lang, "ลิตร", "liter", "")}`;
                    // แต่งระยะทาง
                    worksheet.getCell("C51").font = {
                        bold: true,
                    };
                }
                // ค่าน้ำมัน E51
                if (totalPrice) {
                    worksheet.getCell("E51").value = `${lang == "th"
                        ? `ค่าน้ำมันทั้งหมด`
                        : lang == "en"
                            ? `Total Oil Price`
                            : ""}: ${totalPrice[vehicleIndex]} ${(0, functions_1.translate)(lang, "บาท", "baht", "")}`;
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
                worksheet.addRow([(0, functions_1.translate)(lang, "ลำดับ", "No", ""), ...headers]);
                // เพิ่ม ข้อมูล
                data[vehicleIndex].forEach((obj, i) => {
                    const rowValues = [i + 1];
                    bodyKey.forEach((key) => {
                        const value = isTime(key)
                            ? formatTime(obj[key])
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
                    worksheet.getColumn(useCols[i]).width = new RegExp("location", "i").test(headers[i - 1].toLowerCase())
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
                    for (let row = startData; row < data[vehicleIndex].length + startData + 1; row++) {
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
        const buffer = yield workbook.xlsx.writeBuffer();
        return buffer;
    }
    catch (err) {
        throw err;
    }
});
exports.dataToBuffer = dataToBuffer;
