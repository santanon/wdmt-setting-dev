"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const errorMsg_1 = require("../ultis/errorMsg");
function handleJwt(req, res, next) {
    try {
        let author = req.headers.authorization || "";
        let base64 = author.split(" ")[1];
        let payload = JSON.parse(atob(base64));
        req.payload = {
            user_id: payload.userId,
            profile_id: payload.profileId,
        };
        next();
    }
    catch (_a) {
        let error = (0, errorMsg_1.errorMsg)(401, "Unauthorized, please login again.", "กรุณาเข้าสู่ระบบใหม่อีกครั้ง", "");
        return res.status(error.statusCode).json(error.error);
    }
}
exports.default = { handleJwt };
