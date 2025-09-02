import { NextFunction, Request, Response } from 'express';
import migrationModel from '../model/migrationModel';
import { CustomRequest } from "../interfaces/express";
import { errorMsg } from '../ultis/errorMsg';

async function migrationFleet(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        let { customer_id, admin_user_id }: any = req.query;
        // query description
        // - customer_id: from WDMT_MasterData..Customer
        // - admin_user_id: user_id (customer's admin user) for create person_id (driver) in WDMT_MasterData..Person
        let fleet_id = req.params.fleet_id; // - fleet_id: from ZebraDB..fleet

        if (user_id !== 1) {
            let error = errorMsg(403, "Forbidden", "ผู้ใช้ไม่ได้รับอนุญาตให้เข้าถึงทรัพยากรที่ร้องขอ", "");
            throw error;
        } 

        console.log("Start Migration Process...")

        await migrationModel.migrationFleet(fleet_id, customer_id, user_id, admin_user_id);

        console.log("Finish Migration Process...")

        res.status(200).json({ status: 1, message: `migrate fleet successfully` })
    } catch (err: any) {
        if (err.statusCode) {
            res.status(err.statusCode).json(err.error)
        } else {
            res.status(500).json({ status: 0, message: "failed from server", response: String(err) })
        }
    }
}

export default { migrationFleet }