import express, { Router, Request, Response, NextFunction } from 'express';
import vehicleModelController from '../controller/vehicleModelController';
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/vehiclemodel', verifyPermission('menu412'), vehicleModelController.getVehicleModelTable);
router.get('/vehiclemodel/brand/select', vehicleModelController.getVehicleModelBrand)
router.get('/vehiclemodel/model/select', vehicleModelController.getVehicleModelModel)
router.get('/vehiclemodel/:id', verifyPermission('page458'), vehicleModelController.getVehicleModelData);
router.post('/vehiclemodel', verifyPermission('page457'), vehicleModelController.createVehicleModelData);
router.put('/vehiclemodel/:id', verifyPermission('page459'), vehicleModelController.updateVehicleModelData);
router.delete('/vehiclemodel/:id', verifyPermission('page460'), vehicleModelController.deleteVehicleModelData);

export default router;