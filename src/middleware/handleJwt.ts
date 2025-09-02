import express, { Router, Request, Response, NextFunction } from "express";
import { errorMsg } from "../ultis/errorMsg";
import { CustomRequest } from "../interfaces/express";

function handleJwt(req: CustomRequest, res: Response, next: NextFunction) {
  try {
    let author = req.headers.authorization || "";
    let base64 = author.split(" ")[1];
    let payload = JSON.parse(decodeURIComponent(atob(base64)));
    req.payload = {
      user_id: payload.userId,
      profile_id: payload.profileId,
    };
    next();
  } catch {
    let error = errorMsg(
      401,
      "Unauthorized, please login again.",
      "กรุณาเข้าสู่ระบบใหม่อีกครั้ง",
      ""
    );
    return res.status(error.statusCode).json(error.error);
  }
}

export default { handleJwt };
