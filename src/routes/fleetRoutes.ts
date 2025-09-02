import express, { Router } from "express";
import fleetController from "../controller/fleetController";
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/fleet', verifyPermission('menu407'), fleetController.getFleetTable);
router.get('/fleet/tree', fleetController.getFleetTree);
router.get('/fleet/select', fleetController.getFleetName)
router.get('/fleet/:id', verifyPermission('page433'), fleetController.getFleetData);
router.delete('/fleet/:id', verifyPermission('page435'), fleetController.deleteFleet);
router.post('/fleet', verifyPermission('page432'), fleetController.createFleetData);
router.put('/fleet/:id', verifyPermission('page434'), fleetController.updateFleetData);

router.get('/fleet/manage/search', fleetController.fleetManageSearch);
router.post('/fleet/manage/move', fleetController.fleetManageMove);
router.post('/fleet/manage/copy', fleetController.fleetManageCopy);
router.post('/fleet/manage/remove', fleetController.fleetManageRemove);

export default router;