import express, { Router } from "express";
import deviceManageController from "../controller/deviceManageController";

const router: Router = express.Router();

router.get('/deviceManage', deviceManageController.getDeviceManageTable);
router.post('/deviceManage/jasper/sms', deviceManageController.callJasperCommand);

export default router