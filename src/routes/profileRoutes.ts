import express, { Router, Request, Response, NextFunction } from 'express';
import profileController from '../controller/profileController';
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/profile', verifyPermission('menu414'), profileController.getProfileTable);
router.get('/profile/select', profileController.getProfileName);
router.get('/profile/:id', verifyPermission('page468'), profileController.getProfileData);
router.post('/profile', verifyPermission('page467'), profileController.createProfileData);
router.put('/profile/:id', verifyPermission('page469'), profileController.updateProfileData);
router.delete('/profile/:id', verifyPermission('page470'), profileController.deleteProfileData);

export default router