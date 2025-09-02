"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.readXLSX = void 0;
const XLSX = require('xlsx');
function readXLSX(file) {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    const firstSheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);
    return jsonData;
}
exports.readXLSX = readXLSX;
