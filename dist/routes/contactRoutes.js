"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const contactController_1 = __importDefault(require("../controller/contactController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/contact', (0, permission_1.verifyPermission)('menu403'), contactController_1.default.getContactTable);
router.get('/contact/:id', (0, permission_1.verifyPermission)('page413'), contactController_1.default.getContactData);
router.delete('/contact/:id', (0, permission_1.verifyPermission)('page415'), contactController_1.default.deleteContact);
router.post('/contact', (0, permission_1.verifyPermission)('page412'), contactController_1.default.createContactData);
router.put('/contact/:id', (0, permission_1.verifyPermission)('page414'), contactController_1.default.updateContactData);
exports.default = router;
