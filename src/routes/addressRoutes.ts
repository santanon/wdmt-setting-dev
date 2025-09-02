import express, {Router} from 'express';
import addressController from '../controller/addressController';
import { verifyPermission } from '../middleware/permission';

const multer = require('multer');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const router: Router = express.Router();

router.get('/address', verifyPermission('menu406'), addressController.getAddressTable)
router.get('/address/select', addressController.getAddressLocation)
router.get('/address/province/select', addressController.getAddressProvince)
router.get('/address/district/select', addressController.getAddressDistrict)
router.get('/address/subdistrict/select', addressController.getAddressSubDistrict)
router.get('/address/:id', verifyPermission('page428'), addressController.getAddressData)
router.post('/address', verifyPermission('page427'), upload.array('files'), addressController.createAddressData)
router.put('/address/:id', verifyPermission('page429'), upload.array('files'), addressController.updateAddressData)
router.delete('/address/:id', verifyPermission('page430'), addressController.deleteAddress)

export default router