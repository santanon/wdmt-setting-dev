import express, { Router, Request, Response, NextFunction } from 'express';
import userAccountController from '../controller/userAccountController';
import { verifyPermission } from '../middleware/permission';

const router: Router = express.Router();

router.get('/useraccount', verifyPermission('menu413'), userAccountController.getUserAccountTable);
router.get('/useraccount/:id', verifyPermission('page463'), userAccountController.getUserAccountData);
router.post('/useraccount/forget-password', userAccountController.getPasswordByUsername);
router.post('/useraccount/request-reset-password', userAccountController.requestResetPassword);
router.post('/useraccount/set-password', userAccountController.resetPasswordWithToken);
router.delete('/useraccount/:id', verifyPermission('page465'), userAccountController.deleteUserAccountData);
router.post('/useraccount', verifyPermission('page462'), userAccountController.createUserAccountData);
router.put('/useraccount/reset-password', verifyPermission('menu601'), userAccountController.resetUserAccountPassword);
router.put('/useraccount/:id', verifyPermission('page464'), userAccountController.updateUserAccountData);
// temporary - change password directly by software team
router.put('/useraccount/:id/changepassword', userAccountController.updateUserAccountPassword);

export default router