import express, { Router } from "express";
import deviceController from "../controller/deviceController";
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/device', verifyPermission('menu409'), deviceController.getDeviceTable);
router.get('/device/vehicle/:id', deviceController.getDeviceInVehicle);
router.get('/device/:id', verifyPermission('page443'), deviceController.getDeviceData);
router.delete('/device/:id', verifyPermission('page445'), deviceController.deleteDevice);
router.post('/device', verifyPermission('page442'), deviceController.createDeviceData);
router.put('/device/:id', verifyPermission('page444'), deviceController.updateDeviceData);

export default router