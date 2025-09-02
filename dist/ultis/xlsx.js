"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.objectsOfArrayToBuffer = void 0;
const XLSX = require("xlsx");
const objectsOfArrayToBuffer = (data) => {
    for (const obj of data.recordset) {
        obj["change_to"] = "";
    }
    const workbook = XLSX.utils.book_new();
    // Convert data array to worksheet
    const worksheet = XLSX.utils.json_to_sheet(data.recordset);
    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    // Convert the workbook to a buffer
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    return buffer;
};
exports.objectsOfArrayToBuffer = objectsOfArrayToBuffer;
