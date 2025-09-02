import { NextFunction, Request, Response } from "express";
import deviceModel from "../model/deviceModel";
import { duplicateError } from '../middleware/handleError';
import { CustomRequest } from "../interfaces/express";
import { DeviceType } from "../interfaces/device";
import { fillMessage } from "../ultis/validationText";

async function getDeviceTable(req: CustomRequest, res: Response) {
    try {
        const page = req.query.page === undefined ? "0" : req.query.page as string;
        const index = (10 * (parseInt(page) - 1)) + 1;
        const filter = req.query.filter !== undefined ? req.query.filter as string : "";
        const packageQuery = req.query.package !== undefined ? req.query.package as string : '0';
        const checkPackage: boolean = packageQuery.toLowerCase() === "true" ? true : !!parseInt(req.query.package as string)

        const result = await deviceModel.getDeviceTable(index, filter, checkPackage)
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getDeviceInVehicle(req: CustomRequest, res: Response) {
    try {
        const result = await deviceModel.getDeviceInVehicle(req.params.id);
        res.status(200).json({ status: 1, message: "ok", response: result })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function getDeviceData(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;
        const result = await deviceModel.getDeviceData(req.params.id, user_id);

        if (result.device.device_id) {
            res.status(200).json({ status: 1, message: "ok", response: result });
        } else {
            res.status(403).json({ status: 2, message: "Forbidden", response: null});
        }
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function deleteDevice(req: CustomRequest, res: Response) {
    try {
        let { user_id, profile_id } = req.payload;

        await deviceModel.deleteDevice(req.params.id, user_id);
        res.status(200).json({ status: 1, message: "deleted succesfully" })
    } catch (err) {
        res.status(500).json({ status: 0, message: "failed from server", response: err })
    }
}

async function createDeviceData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: DeviceType = JSON.parse(req.body.jsonData);
        let { user_id, profile_id } = req.payload;

        if ((body.migrate && !body.device.veh_id) || (!body.migrate && (!body.device.veh_id || !body.device.device_config_type_code_id))) {
            res.status(500).json(fillMessage)
            return 0;
        }

        // migrate device, vehicle by veh_id from ZebraDB database 
        if (body.migrate) {
            let result = await deviceModel.checkMigrateDevcie(body.device.veh_id);
            if (result === undefined) {
                res.status(404).json({ status: 0, message: { en: "veh_id is not found in the old database", th: "ไม่พบข้อมูล veh_id ในระบบเก่า", cn: "" } })
                return;
            } else if (result.serial_no === null) {
                res.status(404).json({ status: 0, message: { en: "box serial_id is not found in the old database", th: "ไม่พบรหัสซีเรียลของกล่องในระบบเก่า", cn: "" } })
                return;
            } else if (!result.registration && !result.frame_no) {
                res.status(404).json({ status: 0, message: { en: "license_plate and frame_no is not found in the old database", th: "ไม่พบป้ายทะเบียนและเลขตัวถังของยานพาหนะในระบบเก่า", cn: "" } })
                return;
            }
        }

        await deviceModel.createDeviceData(body, user_id)
        res.status(201).json({ status: 1, message: "created succesfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

async function updateDeviceData(req: CustomRequest, res: Response, next: NextFunction) {
    try {
        let body: DeviceType = JSON.parse(req.body.jsonData)
        let { user_id, profile_id } = req.payload;

        if (!body.device.veh_id || !body.device.device_config_type_code_id) {
            res.status(500).json(fillMessage)
            return 0;
        }

        await deviceModel.updateDeviceData(req.params.id, body, user_id)
        res.status(200).json({ status: 1, message: "updated successfully" })
    } catch (err) {
        console.log(err);
        duplicateError(err, next);
    }
}

export default { getDeviceTable, getDeviceInVehicle, getDeviceData, deleteDevice, createDeviceData, updateDeviceData }