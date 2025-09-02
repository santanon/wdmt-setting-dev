"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const body_parser_1 = __importDefault(require("body-parser"));
const customerRoutes_1 = __importDefault(require("./routes/customerRoutes"));
const personRoutes_1 = __importDefault(require("./routes/personRoutes"));
const addressRoutes_1 = __importDefault(require("./routes/addressRoutes"));
const contactRoutes_1 = __importDefault(require("./routes/contactRoutes"));
const masterCodeRoutes_1 = __importDefault(require("./routes/masterCodeRoutes"));
const fleetRoutes_1 = __importDefault(require("./routes/fleetRoutes"));
const vehicleRoutes_1 = __importDefault(require("./routes/vehicleRoutes"));
const deviceSerialRoutes_1 = __importDefault(require("./routes/deviceSerialRoutes"));
const deviceRoutes_1 = __importDefault(require("./routes/deviceRoutes"));
const userAccountRoutes_1 = __importDefault(require("./routes/userAccountRoutes"));
const cardRoutes_1 = __importDefault(require("./routes/cardRoutes"));
const documentRoutes_1 = __importDefault(require("./routes/documentRoutes"));
const packageRoutes_1 = __importDefault(require("./routes/packageRoutes"));
const vehicleModelRoutes_1 = __importDefault(require("./routes/vehicleModelRoutes"));
const profileRoutes_1 = __importDefault(require("./routes/profileRoutes"));
const consolidateRoutes_1 = __importDefault(require("./routes/consolidateRoutes"));
const notificationRoutes_1 = __importDefault(require("./routes/notificationRoutes"));
const migrationRoutes_1 = __importDefault(require("./routes/migrationRoutes"));
const handleJwt_1 = __importDefault(require("./middleware/handleJwt"));
const handleError_1 = __importDefault(require("./middleware/handleError"));
const reportRoutes_1 = require("./routes/reportRoutes");
const body_parser_2 = __importDefault(require("body-parser"));
require("dotenv").config();
const app = (0, express_1.default)();
const PORT = process.env.PORT;
app.use(body_parser_2.default.json({ limit: "50mb" }));
app.use(body_parser_2.default.urlencoded({ limit: "50mb", extended: true }));
app.use((0, cors_1.default)());
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*"); // ให้ทุกโดเมนสามารถเข้าถึงได้
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE"); // กำหนด HTTP Methods ที่อนุญาต
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization"); // กำหนด HTTP Headers ที่อนุญาต
    res.setHeader("Access-Control-Allow-Credentials", "true"); // อนุญาตให้ใช้ credentials (เช่น cookies)
    next();
});
app.use(body_parser_1.default.json());
app.use(body_parser_1.default.urlencoded({ extended: true }));
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] port:${PORT} ${req.method} ${req.url}`);
    next();
});
app.use(handleJwt_1.default.handleJwt);
// route
app.use("/", customerRoutes_1.default);
app.use("/", personRoutes_1.default);
app.use("/", addressRoutes_1.default);
app.use("/", contactRoutes_1.default);
app.use("/", masterCodeRoutes_1.default);
app.use("/", fleetRoutes_1.default);
app.use("/", vehicleRoutes_1.default);
app.use("/", deviceSerialRoutes_1.default);
app.use("/", deviceRoutes_1.default);
app.use("/", userAccountRoutes_1.default);
app.use("/", cardRoutes_1.default);
app.use("/", documentRoutes_1.default);
app.use("/", packageRoutes_1.default);
app.use("/", vehicleModelRoutes_1.default);
app.use("/", profileRoutes_1.default);
app.use("/", consolidateRoutes_1.default);
app.use("/", notificationRoutes_1.default);
app.use("/", reportRoutes_1.reportRouter);
app.use("/", customerRoutes_1.default);
app.use("/", personRoutes_1.default);
app.use("/", addressRoutes_1.default);
app.use("/", contactRoutes_1.default);
app.use("/", masterCodeRoutes_1.default);
app.use("/", fleetRoutes_1.default);
app.use("/", vehicleRoutes_1.default);
app.use("/", deviceSerialRoutes_1.default);
app.use("/", deviceRoutes_1.default);
app.use("/", userAccountRoutes_1.default);
app.use("/", cardRoutes_1.default);
app.use("/", documentRoutes_1.default);
app.use("/", packageRoutes_1.default);
app.use("/", vehicleModelRoutes_1.default);
app.use("/", profileRoutes_1.default);
app.use("/", consolidateRoutes_1.default);
app.use("/", notificationRoutes_1.default);
app.use("/", migrationRoutes_1.default);
// app.use(handleError.duplicateError);
app.use(handleError_1.default.handleError);
app.all("*", (req, res) => {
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
