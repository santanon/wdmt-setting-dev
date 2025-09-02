"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const deviceController_1 = __importDefault(require("../controller/deviceController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/device', (0, permission_1.verifyPermission)('menu409'), deviceController_1.default.getDeviceTable);
router.get('/device/vehicle/:id', deviceController_1.default.getDeviceInVehicle);
router.get('/device/:id', (0, permission_1.verifyPermission)('page443'), deviceController_1.default.getDeviceData);
router.delete('/device/:id', (0, permission_1.verifyPermission)('page445'), deviceController_1.default.deleteDevice);
router.post('/device', (0, permission_1.verifyPermission)('page442'), deviceController_1.default.createDeviceData);
router.put('/device/:id', (0, permission_1.verifyPermission)('page444'), deviceController_1.default.updateDeviceData);
exports.default = router;
