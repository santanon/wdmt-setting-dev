"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const migrationController_1 = __importDefault(require("../controller/migrationController"));
const router = express_1.default.Router();
router.post('/migration/fleet/:fleet_id', migrationController_1.default.migrationFleet);
exports.default = router;
