"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const consolidateController_1 = __importDefault(require("../controller/consolidateController"));
const router = express_1.default.Router();
router.post("/consolidate/masterdata/vehicle/:customerCode", consolidateController_1.default.createVehicleConsolidate);
exports.default = router;
