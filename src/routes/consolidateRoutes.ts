import express, { Router } from "express";
import consolidateController from "../controller/consolidateController";

const router: Router = express.Router();

router.post("/consolidate/masterdata/vehicle/:customerCode", consolidateController.createVehicleConsolidate);

export default router;
