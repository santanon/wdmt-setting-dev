import express, {Router} from 'express';
import contactController from '../controller/contactController';
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/contact', verifyPermission('menu403'), contactController.getContactTable)
router.get('/contact/:id', verifyPermission('page413'), contactController.getContactData)
router.delete('/contact/:id', verifyPermission('page415'), contactController.deleteContact)
router.post('/contact', verifyPermission('page412'), contactController.createContactData)
router.put('/contact/:id', verifyPermission('page414'), contactController.updateContactData)

export default router