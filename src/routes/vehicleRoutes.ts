import express, { Router, Request, Response, NextFunction } from 'express';
import vehicleController from '../controller/vehicleController';
import { verifyPermission } from '../middleware/permission';

const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router: Router = express.Router();

router.get('/vehicle', verifyPermission('menu408'), vehicleController.getVehicleTable);
router.get('/vehicle/select', vehicleController.getVehicleLicensePlate);
router.post('/vehicle/select/eta', vehicleController.getVehicleSetupETA);
router.get('/vehicle/:id', verifyPermission('page438'), vehicleController.getVehicleData);
router.delete('/vehicle/:id', verifyPermission('page440'), vehicleController.deleteVehicle);
router.post('/vehicle', verifyPermission('page437'), upload.array('files'), vehicleController.createVehicleData);
router.put('/vehicle/:id', verifyPermission('page439'), upload.array('files'), vehicleController.updateVehicleData);
router.post('/vehicle/update/driver', vehicleController.updateVehicleDriver);

export default router