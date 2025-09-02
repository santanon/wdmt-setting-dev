"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const userAccountController_1 = __importDefault(require("../controller/userAccountController"));
const permission_1 = require("../middleware/permission");
const router = express_1.default.Router();
router.get('/useraccount', (0, permission_1.verifyPermission)('menu413'), userAccountController_1.default.getUserAccountTable);
router.get('/useraccount/:id', (0, permission_1.verifyPermission)('page463'), userAccountController_1.default.getUserAccountData);
router.delete('/useraccount/:id', (0, permission_1.verifyPermission)('page465'), userAccountController_1.default.deleteUserAccountData);
router.post('/useraccount', (0, permission_1.verifyPermission)('page462'), userAccountController_1.default.createUserAccountData);
router.put('/useraccount/:id', (0, permission_1.verifyPermission)('page464'), userAccountController_1.default.updateUserAccountData);
// temporary - change password directly by software team
router.put('/useraccount/:id/changepassword', userAccountController_1.default.updateUserAccountPassword);
exports.default = router;
