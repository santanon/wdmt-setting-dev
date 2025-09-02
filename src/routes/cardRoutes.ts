import express, { Router, Request, Response, NextFunction } from 'express';
import cardController from '../controller/cardController';
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/card', verifyPermission('menu405'), cardController.getCardTable);
router.get('/card/:id', verifyPermission('page423'), cardController.getCardData);
router.delete('/card/:id', verifyPermission('page425'), cardController.deleteCardData);
router.post('/card', verifyPermission('page422'), cardController.createCardData);
router.put('/card/:id', verifyPermission('page424'), cardController.updateCardData);

export default router