import express, { Router } from "express";
import notificationController from "../controller/notificationController";
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/notification/fleet/:fleet_id/event/:evt_id', verifyPermission('menu415'), notificationController.getNotificationTable);
router.get('/notification/:id', verifyPermission('page473'), notificationController.getNotificationData);
router.post('/notification', verifyPermission('page472'), notificationController.createNotificationData);
router.put('/notification/:id', verifyPermission('page474'), notificationController.updateNotificationData);
router.delete('/notification/:id', verifyPermission('page475'), notificationController.deleteNotificationData);

router.get('/event/select', notificationController.getEventName);
router.get('/line/select', notificationController.getLineName);
router.get('/zone/select', notificationController.getZoneName);

export default router;
