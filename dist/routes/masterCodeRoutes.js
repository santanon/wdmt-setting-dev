"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const masterCodeController_1 = __importDefault(require("../controller/masterCodeController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/mastercode/select', masterCodeController_1.default.getMasterCode);
router.get('/mastercode', (0, permission_1.verifyPermission)('menu411'), masterCodeController_1.default.getMasterCodeTable);
router.get('/mastercode/category/select', masterCodeController_1.default.getMasterCodeCategory);
router.get('/mastercode/class/select', masterCodeController_1.default.getMasterCodeClass);
router.get('/mastercode/:id', (0, permission_1.verifyPermission)('page453'), masterCodeController_1.default.getMasterCodeData);
router.post('/mastercode', (0, permission_1.verifyPermission)('page452'), masterCodeController_1.default.createMasterCodeData);
router.put('/mastercode/:id', (0, permission_1.verifyPermission)('page454'), masterCodeController_1.default.updateMasterCodeData);
router.delete('/mastercode/:id', (0, permission_1.verifyPermission)('page455'), masterCodeController_1.default.deleteMasterCode);
exports.default = router;
