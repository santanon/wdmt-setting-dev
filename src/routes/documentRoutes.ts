import express, { Router } from "express";
import documentController from "../controller/documentController";
import { verifyPermission } from '../middleware/permission';

const multer = require("multer");

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router: Router = express.Router();

router.get("/document", verifyPermission('menu404'), documentController.getDocumentTable);
router.get("/document/:id", verifyPermission('page418'), documentController.getDocumentData);
router.post("/document", verifyPermission('page417'), upload.array("files"), documentController.createDocumentData);
router.put("/document/:id", verifyPermission('page419'), documentController.updateDocumentData);
router.delete("/document/:id", verifyPermission('page420'), documentController.deleteDocumentData);
router.get("/document/download/:id", verifyPermission('page418'), documentController.downloadDocument);

router.post("/document/fleet/create", upload.array("files"), documentController.importFleetCreate);
router.post("/document/fleet/update", upload.array("files"), documentController.importFleetUpdate);
router.get("/document/fleet/update", documentController.getFleetFromProfileFleet);
router.get("/document/documentTemplate/:id",documentController.getDocumentTemplate);
router.post("/document/documentTemplate",upload.array("files"),documentController.uploadDocumentTemplate);

export default router;