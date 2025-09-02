"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const profileController_1 = __importDefault(require("../controller/profileController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/profile', (0, permission_1.verifyPermission)('menu414'), profileController_1.default.getProfileTable);
router.get('/profile/select', profileController_1.default.getProfileName);
router.get('/profile/:id', (0, permission_1.verifyPermission)('page468'), profileController_1.default.getProfileData);
router.post('/profile', (0, permission_1.verifyPermission)('page467'), profileController_1.default.createProfileData);
router.put('/profile/:id', (0, permission_1.verifyPermission)('page469'), profileController_1.default.updateProfileData);
router.delete('/profile/:id', (0, permission_1.verifyPermission)('page470'), profileController_1.default.deleteProfileData);
exports.default = router;
