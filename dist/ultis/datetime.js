"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDateTime = void 0;
function getDateTime() {
    let date = new Date();
    let utc7date = new Date(date.getTime() + 7 * 60 * 60 * 1000);
    return utc7date;
}
exports.getDateTime = getDateTime;
