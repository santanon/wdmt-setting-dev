import express, {Router} from "express";
import masterCodeController from "../controller/masterCodeController";
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/mastercode/select', masterCodeController.getMasterCode)
router.get('/mastercode', verifyPermission('menu411'), masterCodeController.getMasterCodeTable)
router.get('/mastercode/category/select', masterCodeController.getMasterCodeCategory)
router.get('/mastercode/class/select', masterCodeController.getMasterCodeClass)
router.get('/mastercode/:id', verifyPermission('page453'), masterCodeController.getMasterCodeData)
router.post('/mastercode', verifyPermission('page452'), masterCodeController.createMasterCodeData)
router.put('/mastercode/:id', verifyPermission('page454'), masterCodeController.updateMasterCodeData)
router.delete('/mastercode/:id', verifyPermission('page455'), masterCodeController.deleteMasterCode)

export default router
