import express, { Router, Request, Response, NextFunction } from 'express';
import { errorMsg } from '../ultis/errorMsg';
import { CustomRequest } from '../interfaces/express';
import userAccountModel from '../model/userAccountModel';

export function verifyPermission(permission_id: string) {
    return async function(req: CustomRequest, res: Response, next: NextFunction) {
        try {
            let { user_id, profile_id } = req.payload;
            let verify = await userAccountModel.verifyPermission(permission_id, profile_id);

            if (!verify) {
                let error = errorMsg(403, "Forbidden", "ผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึงทรัพยากรที่ร้องขอ", "");
                throw error; 
            }
            
            next();
        } catch (error) {
            next(error);
        }
    };
}