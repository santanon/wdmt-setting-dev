import express, { Router } from "express";

import {
  getAdditionalData,
  //
  getLogDataEngineoffController,
  getLogDataOverSpeedLimitController,
  getLogDataIdleController,
  //
  getOilReport,
  getOilReportBuffer,
  getLogDataDaytoDayController,
  getFeatureExcel,
  getLogDataPlaybackController,
} from "../controller/reportController";

export const reportRouter: Router = express.Router();

reportRouter.post("/report/oil", getOilReport);
reportRouter.post("/report/oil/buffer", getOilReportBuffer);
reportRouter.get("/report/additional/:vehId/:lang", getAdditionalData);


reportRouter.post("/report/engineoff", getLogDataEngineoffController);
reportRouter.post("/report/overspeedlimit", getLogDataOverSpeedLimitController);
reportRouter.post("/report/idle", getLogDataIdleController);
reportRouter.post("/report/daytoday", getLogDataDaytoDayController);

reportRouter.post("/report/feature", getFeatureExcel);


reportRouter.post("/report/playbacktemporary", getLogDataPlaybackController);