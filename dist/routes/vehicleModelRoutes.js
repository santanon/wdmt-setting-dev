"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const vehicleModelController_1 = __importDefault(require("../controller/vehicleModelController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/vehiclemodel', (0, permission_1.verifyPermission)('menu412'), vehicleModelController_1.default.getVehicleModelTable);
router.get('/vehiclemodel/brand/select', vehicleModelController_1.default.getVehicleModelBrand);
router.get('/vehiclemodel/model/select', vehicleModelController_1.default.getVehicleModelModel);
router.get('/vehiclemodel/:id', (0, permission_1.verifyPermission)('page458'), vehicleModelController_1.default.getVehicleModelData);
router.post('/vehiclemodel', (0, permission_1.verifyPermission)('page457'), vehicleModelController_1.default.createVehicleModelData);
router.put('/vehiclemodel/:id', (0, permission_1.verifyPermission)('page459'), vehicleModelController_1.default.updateVehicleModelData);
router.delete('/vehiclemodel/:id', (0, permission_1.verifyPermission)('page460'), vehicleModelController_1.default.deleteVehicleModelData);
exports.default = router;
