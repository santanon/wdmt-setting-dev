import express, { Router } from "express";
import customerController from "../controller/customerController";
import { verifyPermission } from '../middleware/permission';

const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router: Router = express.Router();

router.get('/customer', verifyPermission('menu401'), customerController.getCustomerTable)
router.get('/customer/select', customerController.getCustomerName)
router.get('/customer/check', customerController.getCustomerCheck)
router.get('/customer/owner/fleet/:fleet_id', customerController.getCustomerOwnerFleet)
router.get('/customer/owner/user/:user_id', customerController.getCustomerOwnerUser)
router.get('/customer/:id', verifyPermission('page403'), customerController.getCustomerData)
router.delete('/customer/:id', verifyPermission('page405'), customerController.deleteCustomer)
router.post('/customer', verifyPermission('page402'), upload.array('files'), customerController.createCustomerData)
router.put('/customer/:id', verifyPermission('page404'), upload.array('files'), customerController.updateCustomerData)

export default router;