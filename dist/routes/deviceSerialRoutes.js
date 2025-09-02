"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const deviceSerialController_1 = __importDefault(require("../controller/deviceSerialController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/deviceserial', (0, permission_1.verifyPermission)('menu410'), deviceSerialController_1.default.getDeviceSerialTable);
router.get('/deviceserial/select', deviceSerialController_1.default.getDeviceSerialId);
router.get('/deviceserial/:id', (0, permission_1.verifyPermission)('page448'), deviceSerialController_1.default.getDeviceSerialData);
router.delete('/deviceserial/:id', (0, permission_1.verifyPermission)('page450'), deviceSerialController_1.default.deleteDeviceSerial);
router.post('/deviceserial', (0, permission_1.verifyPermission)('page447'), deviceSerialController_1.default.createDeviceSerialData);
router.put('/deviceserial/:id', (0, permission_1.verifyPermission)('page449'), deviceSerialController_1.default.updateDeviceSerialData);
exports.default = router;
