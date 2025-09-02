"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportRouter = void 0;
const express_1 = __importDefault(require("express"));
const reportController_1 = require("../controller/reportController");
exports.reportRouter = express_1.default.Router();
exports.reportRouter.post("/report/oil", reportController_1.getOilReport);
exports.reportRouter.post("/report/oil/buffer", reportController_1.getOilReportBuffer);
exports.reportRouter.get("/report/additional/:vehId/:lang", reportController_1.getAdditionalData);
