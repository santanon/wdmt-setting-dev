"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cardController_1 = __importDefault(require("../controller/cardController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/card', (0, permission_1.verifyPermission)('menu405'), cardController_1.default.getCardTable);
router.get('/card/:id', (0, permission_1.verifyPermission)('page423'), cardController_1.default.getCardData);
router.delete('/card/:id', (0, permission_1.verifyPermission)('page425'), cardController_1.default.deleteCardData);
router.post('/card', (0, permission_1.verifyPermission)('page422'), cardController_1.default.createCardData);
router.put('/card/:id', (0, permission_1.verifyPermission)('page424'), cardController_1.default.updateCardData);
exports.default = router;
