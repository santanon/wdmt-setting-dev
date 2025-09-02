"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const packageController_1 = __importDefault(require("../controller/packageController"));
const router = express_1.default.Router();
router.get('/package', packageController_1.default.getPackageTable);
router.get('/package/:id', packageController_1.default.getPackageData);
router.post('/package', packageController_1.default.createPackageData);
router.put('/package/:id', packageController_1.default.updatePackageData);
router.delete('/package/:id', packageController_1.default.deletePackageData);
exports.default = router;
