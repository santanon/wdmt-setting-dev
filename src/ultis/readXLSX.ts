const XLSX = require('xlsx');

export function readXLSX (file: any) {
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const firstSheetName = workbook.SheetNames[0];
    const firstSheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(firstSheet);

    return jsonData;
}