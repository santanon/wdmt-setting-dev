"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMsg = void 0;
function errorMsg(statusCode = null, msgEn = null, msgTh = null, msgCn = null, errorSystem = null) {
    let result = {
        statusCode: statusCode ? statusCode : 500,
        error: {
            status: 0,
            message: {
                en: msgEn ? msgEn : "Internal Server Error",
                th: msgTh ? msgTh : "เซิฟเวอร์ล้มเหลว",
                cn: msgCn ? msgCn : "",
            },
            response: String(errorSystem),
        }
    };
    return result;
}
exports.errorMsg = errorMsg;
