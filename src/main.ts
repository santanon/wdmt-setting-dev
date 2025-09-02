import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import bp from "body-parser";
import customerRoutes from "./routes/customerRoutes";
import personRoutes from "./routes/personRoutes";
import addressRoutes from "./routes/addressRoutes";
import contactRoutes from "./routes/contactRoutes";
import masterCodeRoutes from "./routes/masterCodeRoutes";
import fleetRoutes from "./routes/fleetRoutes";
import vehicleRoutes from "./routes/vehicleRoutes";
import deviceSerialRoutes from "./routes/deviceSerialRoutes";
import deviceRoutes from "./routes/deviceRoutes";
import userAccountRoutes from "./routes/userAccountRoutes";
import cardRoutes from "./routes/cardRoutes";
import documentRoutes from "./routes/documentRoutes";
import packageRoutes from "./routes/packageRoutes";
import vehicleModelRoutes from "./routes/vehicleModelRoutes";
import profileRoutes from "./routes/profileRoutes";
import consolidateRoutes from "./routes/consolidateRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import migrationRoutes from "./routes/migrationRoutes";
import publicRoutes from "./routes/publicRoutes";
import deviceManageRoutes from "./routes/deviceManageRoutes";

import handleJwt from "./middleware/handleJwt";
import handleError from "./middleware/handleError";
import { reportRouter } from "./routes/reportRoutes";
import bodyParser from "body-parser";

require("dotenv").config();
const app = express();
const PORT = process.env.PORT;

app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

app.use(cors());
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "*"); // ให้ทุกโดเมนสามารถเข้าถึงได้
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE"); // กำหนด HTTP Methods ที่อนุญาต
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization"); // กำหนด HTTP Headers ที่อนุญาต
  res.setHeader("Access-Control-Allow-Credentials", "true"); // อนุญาตให้ใช้ credentials (เช่น cookies)
  next();
});

app.use(bp.json());
app.use(bp.urlencoded({ extended: true }));

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(
    `[${new Date().toISOString()}] port:${PORT} ${req.method} ${req.url}`
  );
  next();
});

// เส้นทางที่ไม่ต้องการการตรวจสอบ JWT
app.use("/", publicRoutes);

app.use((req, res, next) => {
  const publicPaths = [
    "/useraccount/forget-password",
    "/useraccount/request-reset-password",
    '/useraccount/set-password'
  ];

  if (publicPaths.includes(req.path)) {
    return next();
  }

  return handleJwt.handleJwt(req, res, next);
});

// route
app.use("/", customerRoutes);
app.use("/", personRoutes);
app.use("/", addressRoutes);
app.use("/", contactRoutes);
app.use("/", masterCodeRoutes);
app.use("/", fleetRoutes);
app.use("/", vehicleRoutes);
app.use("/", deviceSerialRoutes);
app.use("/", deviceRoutes);
app.use("/", deviceManageRoutes);
app.use("/", userAccountRoutes);
app.use("/", cardRoutes);
app.use("/", documentRoutes);
app.use("/", packageRoutes);
app.use("/", vehicleModelRoutes);
app.use("/", profileRoutes);
app.use("/", consolidateRoutes);
app.use("/", notificationRoutes);
app.use("/", reportRouter);
app.use("/", migrationRoutes);

// app.use(handleError.duplicateError);
app.use(handleError.handleError);


app.all("*", (req: Request, res: Response) => {
  res.status(404).json({
    status: 0,
    message: {
      en: `Invalid url path: ${req.url}`,
      th: `เส้นทางที่เข้าถึงไม่ถูกต้อง: ${req.url}`,
      ch: "",
    },
  });
});

app.listen(PORT, () => {
  console.log("server is running on port : " + PORT);
});
