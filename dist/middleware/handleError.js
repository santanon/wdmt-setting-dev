"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.duplicateError = void 0;
const errorMsg_1 = require("../ultis/errorMsg");
function handleError(err, req, res, next) {
    res.status(err.statusCode).json(err.error);
}
function duplicateError(err, next) {
    let error = (0, errorMsg_1.errorMsg)(null, null, null, null, err);
    let originalErrorMsg = err.originalError;
    if (originalErrorMsg && originalErrorMsg.message.includes('String or binary data would be truncated.')) {
        error = (0, errorMsg_1.errorMsg)(409, "String or binary data would be truncated.", "ข้อมูลที่คุณป้อนมีความยาวเกินกำหนด", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate customer name.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate customer name.", "มีชื่อลูกค้านี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate fleet name.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate fleet name.", "มีชื่อกลุ่มยานยนต์นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate fistname and lastname.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate fistname and lastname.", "มีชื่อจริงและนามสกุลนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate frame no.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate frame no.", "มีหมายเลขตัวถังนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate profile name.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate profile name.", "มีชื่อโปรไฟล์นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate category, class and value.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate category, class and value.", "มีชื่อหมวดหมู่ ประเภทและชื่อ master code นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate brand and model.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate brand and model.", "มีชื่อยี่ห้อและรุ่นยานพาหนะนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate serial id.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate serial id.", "มีรหัสชุดอุปกรณ์นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate username.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate username.", "มีชื่อผู้ใช้งานนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes('Cannot insert duplicate veh_id.')) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate veh_id.", "มีรหัส veh_id นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Customer_Person'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for customer and person.", "มีการเชื่อมโยงระหว่างลูกค้ากับบุคคลนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Address_Customer'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for customer and address.", "มีการเชื่อมโยงระหว่างลูกค้ากับที่อยู่นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Address_MasterCode'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate vlaue for address and address type.", "มีการเชื่อมโยงระหว่างที่อยู่กับประเภทที่อยู่นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Address_Person'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for address and person.", "มีการเชื่อมโยงระหว่างที่อยู่กับบุคคลนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Fleet_Customer'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for fleet and customer.", "มีการเชื่อมโยงระหว่างกลุ่มยานยนต์กับลูกค้านี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Fleet_Person'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for fleet and person.", "มีการเชื่อมโยงระหว่างลูกค้ากับกลุ่มยานยนต์นี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Fleet_Vehicle'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for fleet and vehicle.", "มีการเชื่อมโยงระหว่างกลุ่มยานยนต์กับยานพาหนะนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Person_Role'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for person and role.", "มีการเชื่อมโยงระหว่างบุคคลกับตำแหน่งนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Vehicle_Customer'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for vehicle and customer.", "มีการเชื่อมโยงระหว่างยานพาหนะกับลูกค้านี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Violation of UNIQUE KEY constraint 'UC_Vehicle_Person'.")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot insert duplicate value for vehicle and person.", "มีการเชื่อมโยงระหว่างยานพาหนะกับบุคคลนี้อยู่ในระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Cannot delete driver role because this person is already connected to the fleet or vehicle")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot delete driver role because this person is already connected to the fleet or vehicle.", "ไม่สามารถลบตำแหน่งคนขับได้ เพราะมีการผูกกลุ่มยานยนต์หรือรถยนต์แล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Cannot delete user role because this person is already have account")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot delete user role because this person is already have account.", "ไม่สามารถลบตำแหน่งผู้ใช้งานระบบได้ เพราะมีการผูกบัญชีใช้งานระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Cannot delete person because this person is already connected to the fleet or vehicle")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot delete person because this person is already connected to the fleet or vehicle.", "ไม่สามารถลบบุคคลนี้ได้ เพราะมีการผูกกลุ่มยานยนต์หรือรถยนต์แล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Cannot delete person because this person is already have account")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot delete person because this person is already have account.", "ไม่สามารถลบบุคคลนี้ได้ เพราะมีการผูกบัญชีใช้งานระบบแล้ว", "");
    }
    else if (originalErrorMsg && originalErrorMsg.message.includes("Cannot delete profile because this profile is already connected to account")) {
        error = (0, errorMsg_1.errorMsg)(409, "Cannot delete profile because this profile is already connected to account.", "ไม่สามารถลบโปรไฟล์นี้ได้ เพราะมีการผูกบัญชีใช้งานระบบแล้ว", "");
    }
    next(error);
}
exports.duplicateError = duplicateError;
exports.default = { handleError };
