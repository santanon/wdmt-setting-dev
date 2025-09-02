"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const notificationController_1 = __importDefault(require("../controller/notificationController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/notification/fleet/:fleet_id/event/:evt_id', (0, permission_1.verifyPermission)('menu415'), notificationController_1.default.getNotificationTable);
router.get('/notification/:id', (0, permission_1.verifyPermission)('page473'), notificationController_1.default.getNotificationData);
router.post('/notification', (0, permission_1.verifyPermission)('page472'), notificationController_1.default.createNotificationData);
router.put('/notification/:id', (0, permission_1.verifyPermission)('page474'), notificationController_1.default.updateNotificationData);
router.delete('/notification/:id', (0, permission_1.verifyPermission)('page475'), notificationController_1.default.deleteNotificationData);
router.get('/event/select', notificationController_1.default.getEventName);
router.get('/line/select', notificationController_1.default.getLineName);
router.get('/zone/select', notificationController_1.default.getZoneName);
exports.default = router;
