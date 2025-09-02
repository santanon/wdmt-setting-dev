import express, { Router } from "express";
import deviceSerialController from "../controller/deviceSerialController";
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/deviceserial', verifyPermission('menu410'), deviceSerialController.getDeviceSerialTable);
router.get('/deviceserial/select', deviceSerialController.getDeviceSerialId)
router.get('/deviceserial/:id', verifyPermission('page448'), deviceSerialController.getDeviceSerialData);
router.delete('/deviceserial/:id', verifyPermission('page450'), deviceSerialController.deleteDeviceSerial);
router.post('/deviceserial', verifyPermission('page447'), deviceSerialController.createDeviceSerialData);
router.put('/deviceserial/:id', verifyPermission('page449'), deviceSerialController.updateDeviceSerialData);

export default router