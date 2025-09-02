import express, { Router, Request, Response, NextFunction } from 'express';
import personController from '../controller/personController';
import { verifyPermission } from '../middleware/permission';

const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router: Router = express.Router();

router.get('/person', verifyPermission('menu402'), personController.getPersonTable);
router.get('/person/fleet/vehicle/:vehicle_id', personController.getDriverFleet);
router.get('/person/fleet/:fleet_id', personController.getDriverByFleetId);
router.get('/person/select', personController.getPersonName);
router.get('/person/check', personController.getPersonCheck);
router.get('/person/:id', verifyPermission('page408'), personController.getPersonData);
router.delete('/person/:id', verifyPermission('page410'), personController.daletePerson);
router.post('/person', verifyPermission('page407'), upload.array('files'), personController.createPersonData);
router.put('/person/:id', verifyPermission('page409'), upload.array('files'), personController.updatePersonDate);

router.get('/person/manage/search', personController.personManageSearch);
router.post('/person/manage/move', personController.personManageMove);
router.post('/person/manage/copy', personController.personManageCopy);
router.post('/person/manage/remove', personController.personManageRemove);

export default router